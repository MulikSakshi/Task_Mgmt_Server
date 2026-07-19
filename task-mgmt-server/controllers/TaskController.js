const { sequelize } = require("../config/db");
const { Op, Sequelize } = require("sequelize");
const Task = require("../models/TaskModels");
const AssignTask = require("../models/AssignTaskModel");

async function createTask(req, res) {
  console.log("BODY =", req.body);
  const { title, description, startDate, endDate } = req.body;
  try {
    if (!title || !description || !startDate || !endDate) {
      return res
        .status(400)
        .send({ msg: "All fields required", success: false });
    }
    if (new Date(endDate) <= new Date(startDate)) {
      return res
        .status(400)
        .send({
          msg: "End date should be greater than start date",
          success: false,
        });
    }
    // Check duplicate title
    const existingTask = await Task.findOne({
      where: {
        title: title.trim(),
      },
    });
    if (existingTask) {
      return res.status(400).send({
        msg: "Task with this title already exists",
        success: false,
      });
    }
    await Task.create({
      title: title.trim(),
      description,
      startDate,
      endDate,
    });
    res.status(200).send({ msg: "Task created successfully", success: true });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Server Error", success: false });
  }
}

const getAllTask = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const offset = (page - 1) * limit;

    const { count, rows: tasks } = await Task.findAndCountAll({
      limit,
      offset,
      order: [["createdAt", "DESC"]],
    });

    res.status(200).send({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(count / limit),
      totalTasks: count,
      tasks,
    });
  } catch (error) {
    console.log(error);

    res.status(500).send({
      success: false,
      msg: "Server Error",
    });
  }
};

async function getTaskByID(req, res) {
  const ID = req.params.ID;
  try {
    const task = await Task.findByPk(ID);
    if (!task) {
      return res.status(400).send({ msg: "Task not found", success: false });
    }
    res.status(200).send({ task: task, success: true });
  } catch (error) {
    return res.status(500).send({ msg: "Server Error" });
  }
}

async function updateStatus(req, res) {
  try {
    console.log(req.params);
    console.log(req.body);

    const ID = req.params.ID;

    const task = await Task.findByPk(ID);

    if (!task) {
      return res.status(404).send({
        msg: "Task not found",
        success: false,
      });
    }

    await task.update({
      status: req.body.status,
    });

    return res.status(200).send({
      msg: "Status Updated Successfully",
      success: true,
      task,
    });
  } catch (error) {
    console.log("UPDATE STATUS ERROR:", error);

    return res.status(500).send({
      msg: error.message,
      success: false,
    });
  }
}

async function updateTask(req, res) {
  try {
    console.log(req.params);
    console.log(req.body);

    const ID = req.params.ID;

    const taskUpdate = await Task.findByPk(ID);

    if (!taskUpdate) {
      return res.status(404).send({
        msg: "Task Not Found",
        success: false,
      });
    }

    await taskUpdate.update({
      title: req.body.title,
      description: req.body.description,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
    });

    return res.status(200).send({
      msg: "Task Updated Successfully",
      success: true,
    });
  } catch (error) {
    console.log("UPDATE TASK ERROR:", error);

    return res.status(500).send({
      msg: error.message,
      success: false,
    });
  }
}

async function deleteTask(req, res) {
  const ID = req.params.ID;
  try {
    const taskDel = await Task.findByPk(ID);
    if (!taskDel) {
      res.status(400).send({ msg: "Task Not Found", success: false });
    }
    await taskDel.destroy();
    return res
      .status(200)
      .send({ msg: "Task Deleted Successfully..", success: true });
  } catch (error) {
    res.status(500).send({ msg: "Server Error" });
  }
}

async function getTasksBySelectedMonths(req, res) {
  const { month } = req.query;

  try {
    if (!month) {
      return res.status(400).send({ success: false, msg: "Month is required" });
    }
    const tasks = await Task.findAll({
      where: Sequelize.where(
        Sequelize.fn("MONTH", Sequelize.col("startDate")),
        month
      ),
    });
    res.status(200).send({ success: true, data: tasks });
  } catch (error) {
    res.status(500).send({ success: false, msg: "Server Error" });
  }
}

async function getTotalTasks(req, res) {
  try {
    const totalTasks = await Task.count();

    res.status(200).send({
      success: true,
      totalTasks,
    });
  } catch (error) {
    console.log(error);

    res.status(500).send({
      success: false,
      msg: "Server Error",
    });
  }
}

async function getPendingTasks(req, res) {
  try {
    const pendingTasks = await Task.count({
      where: {
        status: "Pending",
      },
    });

    res.status(200).send({
      success: true,
      pendingTasks,
    });
  } catch (error) {
    console.log(error);

    res.status(500).send({
      success: false,
      msg: "Server Error",
    });
  }
}

async function getInprogressTasks(req, res) {
  try {
    const inProgressTasks = await Task.count({
      where: {
        status: "InProgress",
      },
    });

    res.status(200).send({
      success: true,
      inProgressTasks,
    });
  } catch (error) {
    console.log(error);

    res.status(500).send({
      success: false,
      msg: "Server Error",
    });
  }
}

async function getCompletedTasks(req, res) {
  try {
    const completedTasks = await Task.count({
      where: {
        status: "Completed",
      },
    });

    res.status(200).send({
      success: true,
      completedTasks,
    });
  } catch (error) {
    console.log(error);

    res.status(500).send({
      success: false,
      msg: "Server Error",
    });
  }
}

const searchTasks = async (req, res) => {
  try {
    const { search } = req.query;
    const tasks = await Task.findAll({
      where: {
        title: {
          [Op.like]: `%${search}%`,
        },
      },
    });
    res.status(200).send({ success: true, tasks });
  } catch (error) {
    res.status(500).send({ success: false, msg: "Server Error" });
  }
};

const getLatestFiveTasks = async (req, res) => {
  try {
    const tasks = await Task.findAll({
      order: [["createdAt", "DESC"]],
      limit: 5,
    });
    res.status(200).send({ success: true, count: tasks.length, tasks });
  } catch (error) {
    res.status(500).send({ success: false, msg: "Server Error" });
  }
};

//user dashboard
async function getUserTotalTasks(req, res) {
  try {
    const userId = req.user.id;

    const totalTasks = await AssignTask.count({
      where: {
        userId: userId,
      },
    });

    return res.status(200).send({
      success: true,
      totalTasks,
    });
  } catch (error) {
    console.log(error);

    res.status(500).send({
      success: false,
      msg: "Server Error",
    });
  }
}

async function getUserPendingTasks(req, res) {
  try {
    const userId = req.user.id;

    const pendingTasks = await AssignTask.count({
      where: {
        userId: userId,
        status: "Pending",
      },
    });

    res.status(200).send({
      success: true,
      pendingTasks,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      msg: "Server Error",
    });
  }
}

async function getUserCompletedTasks(req, res) {
  try {
    const userId = req.user.id;

    const completedTasks = await AssignTask.count({
      where: {
        userId: userId,
        status: "Completed",
      },
    });

    res.status(200).send({
      success: true,
      completedTasks,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      msg: "Server Error",
    });
  }
}

async function getUserInProgressTasks(req,res){

  try{
  
  const userId=req.user.id;
  
  
  const inProgressTasks = await AssignTask.count({
  
  where:{
  userId:userId,
  status:"In-progress"
  }
  
  });
  
  
  res.status(200).send({
  success:true,
  inProgressTasks
  });
  
  
  }catch(error){
  
  res.status(500).send({
  success:false,
  msg:"Server Error"
  });
  
  }
  
  }

module.exports = {
  createTask,
  getAllTask,
  getTaskByID,
  updateStatus,
  updateTask,
  deleteTask,
  getPendingTasks,
  getInprogressTasks,
  getCompletedTasks,
  getTotalTasks,
  getTasksBySelectedMonths,
  searchTasks,
  getLatestFiveTasks,
  getUserTotalTasks,
  getUserPendingTasks,
  getUserInProgressTasks
};
