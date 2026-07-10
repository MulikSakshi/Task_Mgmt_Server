const AssignTask = require('../models/assignTaskModel')
const Task = require('../models/TaskModels')
const User = require('../models/userModel')

async function assignTaskToUser(req, res) {
  const { taskID, userID } = req.body;

  console.log("BODY =", req.body);

  try {
    const user = await User.findByPk(userID);
    const task = await Task.findByPk(taskID);

    console.log("USER =", user);
    console.log("TASK =", task);

    if (!user || !task) {
      return res.status(400).send({
        msg: "task and user not found",
        success: false,
      });
    }

    await AssignTask.create({
      taskID,
      userID,
    });

    return res.status(200).send({
      msg: "Task assigned successfully",
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).send({
      msg: "Server Error",
      success: false,
    });
  }
}

async function getAllAssignTable(req, res) {
    try {
        assignRecords = await AssignTask.findAll()
        res.status(200).send({ assignRecords: assignRecords, success: true })
    } catch (error) {
        console.log(error)
        res.status(500).send({ msg: "Server error" })
    }
}

async function getTasksByUSer(req, res) {
    const userID = req.user.id
    try {
        const getTasks = await AssignTask.findAll({
            where:{userID:userID},
            include:[
                {
                    model:Task,
                    attributes:['id','title','startDate','endDate','status']
                }
            ]
        })
        res.status(200).send({getTasks:getTasks,success:true})

    } catch (error) {
        console.log(error)
        res.status(500).send({ msg: "Server error" })
    }
}

async function getTaskWithUsers(req, res) {
    const taskID = req.params.TASKID;
    try {
        const assignments = await AssignTask.findAll({
            where: {
                taskID: taskID,
            },
            include: [
                {
                    model: User,
                    attributes: ["id", "name", "email"],
                },
                {
                    model: Task
                },
            ],
        });

        const result = {
            task: {
                id: assignments[0].Task.id,
                title: assignments[0].Task.title,
                description: assignments[0].Task.description,
                status: assignments[0].Task.status,
                startDate: assignments[0].Task.startDate,
                endDate: assignments[0].Task.endDate,
            },

            users: assignments.map((item) => ({
                id: item.User.id,
                name: item.User.name,
                email: item.User.email,
            })),
        };

        res.status(200).send({ details: result, success: true })

    } catch (error) {
        console.log(error)
        res.status(500).send({ msg: "Server error" })

    }
}

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const assignedTask = await AssignTask.findOne({
      where: {
        userID: id,
      },
    });
    if (assignedTask) {
      return res.status(400).send({success: false,msg: "Cannot delete user. Tasks are assigned to this user.",});
    }
    const deletedUser = await User.destroy({
      where: {
        id,
      },
    });
    if (!deletedUser) {
      return res.status(404).send({success: false,msg: "User not found",});
    }
    res.status(200).send({success: true,msg: "User deleted successfully",});
  } catch (error) {
   res.status(500).send({success: false,msg: "Server Error",});
  }
};

module.exports = {
    assignTaskToUser, 
    getAllAssignTable,
    getTasksByUSer,
    getTaskWithUsers,
    deleteUser
}