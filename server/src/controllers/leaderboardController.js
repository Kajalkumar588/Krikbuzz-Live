
import Prediction from "../models/Prediction.js";

export const getLeaderboard = async (req, res) => {
  try {
    const { matchId } = req.params;

    const leaderboard = await Prediction.aggregate([
      {
        $match: {
          matchId: new (await import("mongoose")).default.Types.ObjectId(matchId),
        },
      },
      {
        $group: {
          _id: "$userId",
          totalPoints: { $sum: "$points" },
          predictionsCount: { $sum: 1 },
        },
      },
      {
        $sort: {
          totalPoints: -1,
        },
      },
      {
        $limit: 50,
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          name: "$user.name",
          totalPoints: 1,
          predictionsCount: 1,
        },
      },
    ]);

    res.status(200).json({
      count: leaderboard.length,
      leaderboard,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
