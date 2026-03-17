const mongoose=require('mongoose')
const connection=async()=>{
    try{
        await mongoose.connect('mongodb+srv://rutujanandkhile11_db_user:Rutuja11@cluster0.hzevhtz.mongodb.net/sliderdb')
        console.log(mongoose.connection.readyState)
        console.log("DB Connection sucessfully")

    }catch(err)

    {
         console.log(mongoose.connection.readyState)
        console.log("DB Connection faild"+err)

    }
}
connection()
module.exports=connection