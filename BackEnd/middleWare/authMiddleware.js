const isAdmin = (req, res, next) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Not admin",
            });
        }

        next(); 
    } catch (e) {
        return res.status(500).json({
            message: "ERROR in file",
            error: e.message,
        });
    }
};

module.exports = { isAdmin };