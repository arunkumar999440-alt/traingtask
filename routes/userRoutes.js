import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

//GET LOGGED-IN USER PROFILE

router.get("/profile", authMiddleware, (req, res) =>{

    res.status(200).json({
        message:"Profile fetched successfully",
        user:req.user
    });
});

//ADMIN-ONLY ROUTE

router.get("/admin",authMiddleware, authorizeRoles("admin"),
(req,res) =>{
    res.status(200).json({
        message:"Admin route accessed successfully",
        user:req.user
    });
}
);

//MEMBER -ONLY ROUTE
router.get("/member",authMiddleware, authorizeRoles("user"),
(req,res) =>{
    res.status(200).json({
        message:"Member route accessed successfully",
        user:req.user
    });
}
);

export default router;