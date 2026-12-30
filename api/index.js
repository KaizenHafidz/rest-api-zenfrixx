module.exports=(req,res)=>{req.query=req.query||{};req.query.path=[];return require("./[...path]")(req,res)};
