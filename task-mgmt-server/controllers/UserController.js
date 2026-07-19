const User = require("../models/UserModel");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();
const Task = require("../models/TaskModels");

const AssignTask = require("../models/AssignTaskModel");

const register = async (req, res) => {
  try {
    const { name, email, password, contactNumber } = req.body;

    if (!name || !email || !password || !contactNumber) {
      return res.status(400).send({
        msg: "All fields are required",
        success: false,
      });
    }

    const existingUser = await User.findOne({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).send({
        msg: "User already exists",
        success: false,
      });
    }

    const salt = await bcryptjs.genSalt(10);
    const hashedPassword = await bcryptjs.hash(password, salt);

    let imgPath = null;

    if (req.file) {
      imgPath = `/uploads/users/${req.file.filename}`;
    }

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      contactNumber,
      imgPath,
    });

    return res.status(201).send({
      msg: "Successfully Registered",
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        contactNumber: newUser.contactNumber,
        imgPath: newUser.imgPath,
      },
    });
  } catch (error) {
    console.log(error);

    return res.status(500).send({
      msg: "Server Error",
      success: false,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send({
        msg: "Email and Password are required",
        success: false,
      });
    }

    const existingUser = await User.findOne({
      where: { email },
    });

    if (!existingUser) {
      return res.status(404).send({
        msg: "User does not exist",
        success: false,
      });
    }

    const isPassCorrect = await bcryptjs.compare(
      password,
      existingUser.password
    );

    if (!isPassCorrect) {
      return res.status(401).send({
        msg: "Invalid Credentials",
        success: false,
      });
    }

    const token = jwt.sign(
      {
        id: existingUser.id,
        role: existingUser.role,
      },
      process.env.SECRET_KEY,
      {
        expiresIn: "2h",
      }
    );

    return res.status(200).send({
      msg: "Logged in Successfully",
      success: true,

      user: {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        contactNumber: existingUser.contactNumber,
        imgPath: existingUser.imgPath,
      },

      token,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).send({
      msg: "Server Error",
      success: false,
    });
  }
};

const getUserInfo = async (req, res) => {
  try {
    const { id } = req.user;

    const user = await User.findByPk(id, {
      attributes: {
        exclude: ["password", "createdAt", "updatedAt"],
      },
    });

    if (!user) {
      return res.status(404).send({
        msg: "User not found",
        success: false,
      });
    }

    return res.status(200).send({
      success: true,

      loggedUser: user,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).send({
      msg: "Server Error",

      success: false,
    });
  }
};

const update = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).send({
        success: false,

        msg: "User not found",
      });
    }

    let imgPath = user.imgPath;

    if (req.file) {
      imgPath = `/uploads/users/${req.file.filename}`;
    }

    await user.update({
      name: req.body.name || user.name,

      email: req.body.email || user.email,

      contactNumber: req.body.contactNumber || user.contactNumber,

      imgPath,
    });

    return res.status(200).send({
      success: true,

      msg: "Profile Updated Successfully",

      user,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).send({
      success: false,

      msg: "Server Error",
    });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll();

    return res.status(200).send({
      users,

      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).send({
      msg: "Server Error",

      success: false,
    });
  }
};

const getTotalNumberOfUsers = async (req, res) => {
  try {
    const totalUsers = await User.count();

    return res.status(200).json({
      totalUsers,

      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      msg: "Server Error",

      success: false,
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const userId = req.user.id;

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({
        success: false,

        msg: "User not found",
      });
    }

    const isMatch = await bcryptjs.compare(oldPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,

        msg: "Old password is incorrect",
      });
    }

    const hashedPassword = await bcryptjs.hash(newPassword, 10);

    await user.update({
      password: hashedPassword,
    });

    return res.status(200).json({
      success: true,

      msg: "Password changed successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,

      msg: "Server Error",
    });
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
      },
      include: [
        {
          model: Task,
          where: {
            status: "Pending",
          },
        },
      ],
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
      },
      include: [
        {
          model: Task,
          where: {
            status: "Completed",
          },
        },
      ],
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

async function getUserInProgressTasks(req, res) {
  try {
    const userId = req.user.id;

    const inProgressTasks = await AssignTask.count({
      where: {
        userId: userId,
      },
      include: [
        {
          model: Task,
          where: {
            status: "Inprogress",
          },
        },
      ],
    });
    res.status(200).send({
      success: true,
      inProgressTasks,
    });
  } catch (error) {
    res.status(500).send({
      success: false,
      msg: "Server Error",
    });
  }
}

module.exports = {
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
  getUserInProgressTasks,
};
