const express = require('express')
const {assignTaskToUser,getTasksByUSer, getAllAssignTable,getTaskWithUsers,deleteUser,updateStatus} = require('../controllers/assignTaskController')
const {auth,admin} = require('../middleware/auth')
const router = express.Router()

router.post('/assign-task', auth, admin, assignTaskToUser)
router.get('/getAllAssignTable',auth, admin,  getAllAssignTable)//Get all tasks assign to all users
router.get('/get-tasks-by-user',auth, getTasksByUSer)//Get all tasks of perticular user
router.get('/getTaskWithUsers/:TASKID',auth, getTaskWithUsers) //perticular task is assign to how many users
router.delete('/delete/:id', deleteUser);
router.patch(
    "/updateStatus/:id",
    auth,
    updateStatus
  );


module.exports = router