const express = require('express')
const {auth,admin} = require('../middleware/auth')
const {
    register,
    login,
    getUserInfo,
    update,
    getAllUsers,
    getTotalNumberOfUsers,
    changePassword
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


module.exports = router;

