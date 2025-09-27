export function errorHandler(err, req, res, next) {
    console.error("❌ Pipeline error:", err);

    res.status(err.statusCode || 500).json({
        videoId: req.body?.videoId || null,
        status: "error",
        message: err.message || "Internal Server Error",
        errorCode: err.code || "INTERNAL_ERROR",
        errorDetail: err.detail || (typeof err === "string" ? err : null),
    });
}
