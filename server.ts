import express, { Application, Request, Response } from "express";
import { get } from "http";
import mongoose from "mongoose";

const app: Application = express();
const port = 5000;
app.use(express.json());

mongoose
  .connect("mongodb://localhost:27017/internsDB")
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err: any) => {
    console.log("MongoDB connection error:", err.message);
  });

interface IUser {
  name: string;
  email: string;
  password: string;
}

const userSchema = new mongoose.Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

const User = mongoose.model<IUser>("User", userSchema);

app.get("/users", async (req: Request<IUser>, res: Response) => {
  try {
    const getALLUsers = await User.find();
    res
      .status(200)
      .json({ message: "All Users gotten successfully", data: getALLUsers });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.get("/users/:id", async (req: Request, res: Response) => {
  try {
    // const userId = req.params.id
    const getAUser = await User.findById(req.params.id);
    if (!getAUser) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User found", data: getAUser });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});
app.post("/users", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body as IUser;

    const checkUserExists = await User.findOne({ email });
    if (checkUserExists) {
      return res
        .status(400)
        .json({ message: "User already exists, use another email" });
    }
    const createUser = await User.create({ name, email, password });
    res
      .status(201)
      .json({ message: "User created successfully", data: createUser });
  } catch (err: any) {
    res.status(500).json({ message: "An Error occurred", err: err.message });
  }
});

app.put("/login/:id", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as Pick<IUser, "email" | "password">;
    const checkLogin = await User.findOne({ email });
    if (!checkLogin || checkLogin.password !== password) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    res.status(200).json({
      message: "Login successful",
      name: checkLogin.name,
      email: checkLogin.email,
      _id: checkLogin._id,
    });
  } catch (err: any) {
    res.status(500).json({ status: false, err: err.message });
  }
});

app.patch("/users/:id", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body as Partial<IUser>;
    const updateUser = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, password },
      { new: true }
    );
    if (!updateUser) {
      return res.status(404).json({ message: "User not found" });
    }
    res
      .status(200)
      .json({ message: "User updated successfully", data: updateUser });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.delete("/users/:id", async (req: Request, res: Response) => {
  try {
    const findUserToDelete = await User.findByIdAndDelete(req.params.id);
    if (!findUserToDelete) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});

app.delete("/users", async (req: Request, res: Response) => {
  try {
    await User.deleteMany({});
    res.status(200).json({ message: "Users deleted successfully" });
  } catch (err: any) {
    res.status(500).json({ message: "An error occurred", err: err.message });
  }
});
// app.all("*", async (req: Request, res: Response) => {
//   res.status(404).json({ message: "No Routes Found" });
// });

app.listen(port, () => {
  console.log(`server listen http://localhost:${port}`);
});
