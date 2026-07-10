const User = require("../models/UserModel");
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const register = async (req, res) => {
  try {
    let { name, email, password, contactNumber } = req.body;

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
      existingUser.password,
    );

    if (!isPassCorrect) {
      return res.status(401).send({
        msg: "Invalid Credentials",
        success: false,
      });
    }
    const id = existingUser.id;
    const role = existingUser.role;

    const token = jwt.sign({ id: id, role: role }, process.env.SECRET_KEY, {
      expiresIn: "2h",
    });
    return res.status(200).send({
      msg: "Logged in Successfully",
      success: true,

      user: {
        id: existingUser.id,
        name: existingUser.name,
        email: existingUser.email,
        contactNumber: existingUser.contactNumber,
      },
      token: token,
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

    console.log(user);
    if (!user) {
      return res.status(404).send({
        msg: "User not found",
        success: false,
      });
    }
    console.log("************", req.user);
    if (user.imgPath) {
      imgPath = "http://localhost:7005" + user.imgPath;
    }

    const userData = user.toJSON();

    if (userData.imgPath) {
      userData.imgPath = "http://localhost:7005" + userData.imgPath;
    }

    return res.status(200).send({
      success: true,
      loggedUser: userData,
    });
    return res.status(200).send({
      success: true,
      loggedUser: userData,
    });
  } catch (error) {
    res.status(500).send({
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

    const updatedUser = user.toJSON();

    if (updatedUser.imgPath) {
      updatedUser.imgPath =
        "http://localhost:7005" + updatedUser.imgPath;
    }

    return res.status(200).send({
      success: true,
      msg: "Profile Updated Successfully",
      user: updatedUser,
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
    res.status(200).send({ users: users, success: true });
  } catch (error) {
    console.log(error);
    res.status(500).send({ msg: "Server Error" });
  }
};

const getTotalNumberOfUsers = async (req, res) => {
  try {
    const totalUsers = await User.count();

    return res.status(200).json({ totalUsers: totalUsers, success: true });
  } catch (error) {
    console.log(error);

    return res.status(500).json({ msg: "Server Error", success: false });
  }
};

async function changePassword(req, res) {
  try {
    const { oldPassword, newPassword } = req.body;

    const userId = req.user.id;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        msg: "Old password and new password are required",
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        msg: "Password must be at least 6 characters long",
      });
    }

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

    if (oldPassword === newPassword) {
      return res.status(400).json({
        success: false,
        msg: "New password cannot be the same as old password",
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
    console.error(error);

    return res.status(500).json({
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
  getTotalNumberOfUsers,
  changePassword,
  getAllUsers,
};
