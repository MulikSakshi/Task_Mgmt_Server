const express = require('express')
const {auth,admin} = require('../middleware/auth')
const {
    register,
    login,
    getUserInfo,
    update,
    getAllUsers,
    getTotalNumberOfUsers,
    changePassword,
    getUserTotalTasks,
    getUserPendingTasks,
    getUserCompletedTasks,
    getUserInProgressTasks
} = require('../controllers/UserController')
const uploadImage = require('../middleware/multer') 

const router = express.Router()

router.post('/register',uploadImage.single('imgPath'),register)
router.post('/login',login)
router.get('/getUserInfo',auth,getUserInfo)
router.put("/update/:id", uploadImage.single("imgPath"),update);
router.get('/getAllUsers',getAllUsers)
router.get('/totalNumberOfUSers',getTotalNumberOfUsers)
router.patch('/changePassword',auth,changePassword)


//user dashboard route

router.get(
    "/userTotalTasks",
    auth,
    getUserTotalTasks
    );
    
    
    router.get(
    "/userPendingTasks",
    auth,
    getUserPendingTasks
    );
    
    
    router.get(
    "/userCompletedTasks",
    auth,
    getUserCompletedTasks
    );
    
    
    router.get(
    "/userInProgressTasks",
    auth,
    getUserInProgressTasks
    );



module.exports = router;

