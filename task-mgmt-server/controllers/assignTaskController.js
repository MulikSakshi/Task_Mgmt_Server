const AssignTask = require("../models/assignTaskModel");
const Task = require("../models/TaskModels");
const User = require("../models/UserModel");


// Assign task to user
async function assignTaskToUser(req, res) {

  const { taskID, userID } = req.body;

  try {

    const user = await User.findByPk(userID);
    const task = await Task.findByPk(taskID);


    if (!user || !task) {
      return res.status(400).send({
        success: false,
        msg: "Task or User not found",
      });
    }


    await AssignTask.create({
      taskID,
      userID,
    });


    return res.status(200).send({
      success: true,
      msg: "Task assigned successfully",
    });


  } catch(error) {

    console.log(error);

    return res.status(500).send({
      success:false,
      msg:"Server Error"
    });

  }
}




// Get all assigned tasks
async function getAllAssignTable(req,res){

  try{

    const assignRecords = await AssignTask.findAll({
      include:[
        {
          model:Task
        },
        {
          model:User
        }
      ]
    });


    res.status(200).send({
      success:true,
      assignRecords
    });


  }catch(error){

    console.log(error);

    res.status(500).send({
      success:false,
      msg:"Server Error"
    });

  }

}




// Get tasks by user
async function getTasksByUSer(req,res){

  try{

    const userID = req.user.id;


    const getTasks = await AssignTask.findAll({

      where:{
        userID:userID
      },

      include:[
        {
          model:Task,
          attributes:[
            "id",
            "title",
            "startDate",
            "endDate",
            "status"
          ]
        }
      ]

    });


    res.status(200).send({
      success:true,
      getTasks
    });


  }catch(error){

    console.log(error);

    res.status(500).send({
      success:false,
      msg:"Server Error"
    });

  }

}




// Get task with users
async function getTaskWithUsers(req,res){

  try{

    const taskID = req.params.TASKID;


    const assignments = await AssignTask.findAll({

      where:{
        taskID
      },

      include:[
        {
          model:User,
          attributes:[
            "id",
            "name",
            "email"
          ]
        },
        {
          model:Task
        }
      ]

    });


    if(assignments.length === 0){

      return res.status(404).send({
        success:false,
        msg:"No users assigned"
      });

    }


    const result = {

      task: assignments[0].Task,

      users: assignments.map(item=>item.User)

    };


    res.status(200).send({
      success:true,
      details:result
    });


  }catch(error){

    console.log(error);

    res.status(500).send({
      success:false,
      msg:"Server Error"
    });

  }

}





// Delete User
const deleteUser = async(req,res)=>{

  try{

    const {id}=req.params;


    const assignedTask = await AssignTask.findOne({

      where:{
        userID:id
      }

    });


    if(assignedTask){

      return res.status(400).send({

        success:false,

        msg:"Cannot delete user. Tasks are assigned to this user."

      });

    }


    const deletedUser = await User.destroy({

      where:{
        id
      }

    });


    if(!deletedUser){

      return res.status(404).send({

        success:false,

        msg:"User not found"

      });

    }


    res.status(200).send({

      success:true,

      msg:"User deleted successfully"

    });


  }catch(error){

    console.log(error);

    res.status(500).send({

      success:false,

      msg:"Server Error"

    });

  }

};






// Update Task Status
async function updateStatus(req,res){

  try{

    const {id}=req.params;

    const {status}=req.body;


    const task = await Task.findByPk(id);


    if(!task){

      return res.status(404).send({

        success:false,

        msg:"Task not found"

      });

    }


    await task.update({

      status:status

    });


    res.status(200).send({

      success:true,

      msg:"Status Updated Successfully",

      task

    });


  }catch(error){

    console.log("UPDATE STATUS ERROR:",error);


    res.status(500).send({

      success:false,

      msg:"Server Error"

    });

  }

}





module.exports = {

  assignTaskToUser,

  getAllAssignTable,

  getTasksByUSer,

  getTaskWithUsers,

  deleteUser,

  updateStatus

};