import userModel from "./../models/userModel.js";

import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// LOGIN

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, msg: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        
        .json({ success: false, msg: "Invalid credentials" });
    }

    if (isMatch) {
      const token = createToken(user._id);
      res.json({ success: true, message: "LOGIN", token });
    }
  } catch (e) {
    console.log(e);
    res.json({ success: false, message: e.message });
  }
};
// REGISTER

const registerUser = async (req, res) => {
  //   res.json({
  //     msg: "REGISTER API IS WORKING!",
  //   });

  try {
    const { name, email, password } = req.body;

    const exists = await userModel.findOne({ email });
    if (exists) {
      return res.json({ success: true, msg: "Email already exists" });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ success: false, msg: "Invalid email" });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        msg: "Please enter a password with more than six characters",
      });
    }

    const salt = await bcrypt.genSalt(10);

    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
      name,
      email,
      password: hashedPassword,
    });

    const user = await newUser.save();

    const token = createToken(user._id);

    res.json({
      success: true,
      token,
      //   user: {
      //     id: user._id,
      //     name: user.name,
      //     email: user.email,
      //   },
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({ success: false, msg: e.message });
  }
};
// ADMIN LOGIN

const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      const token = jwt.sign(email + password, process.env.JWT_SECRET);
      res.json({ success: true, token });
    } else {
      res.status(401).json({ success: false, msg: "Invalid credentials" });
    }
  } catch (e) {
    console.log(e);
    res.status(500).json({ success: false, msg: e.message });
  }
};

export { loginUser, registerUser, adminLogin };
