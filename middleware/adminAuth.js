import jwt from "jsonwebtoken";

const adminAuth = async (req, res, next) => {
  try {
    const { token } = req.headers;

    if (!token) {
      return res
        .status(401)
        .json({ success: false, msg: "Token not provided" });
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
    //console.log(decodedToken);

    if (decodedToken !== process.env.ADMIN_EMAIL + process.env.ADMIN_PASSWORD) {
      //  if (decodedToken.id !== "6778f86cab88aa53e4afedb7") {
      return res.json({ success: false, msg: "Invalid Decoded Admin Token" });
    }

    next();
  } catch (err) {
    console.log(err);
    return res.status(403).json({ success: false, msg: err.message });
  }
};

export default adminAuth;
