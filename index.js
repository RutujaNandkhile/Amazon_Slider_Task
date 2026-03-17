const express = require('express')
const app = express()

const HOST = '127.0.0.1'
const PORT = 3000

// ✅ VIEW ENGINE (IMPORTANT)
app.set('view engine', 'ejs')
app.set('views', __dirname + '/views')

// middleware
app.use(express.static('public'))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// DB
require('./config/db')

// Model
const Slider = require('./model/sliderSchema')

// multer
const multer = require('multer')

const storage = multer.diskStorage({
    destination: 'public/upload/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + "_" + file.originalname)
    }
})

const upload = multer({ storage })

// ================= ADMIN =================
app.get('/', (req, res) => {
    res.render("adminslider")   // ✅ no .ejs
})

// ================= HOME =================
app.get('/home', async (req, res) => {
    try {
        const sliders = await Slider.find()
        res.render('home', { sliders })   // ✅ fixed
    } catch (err) {
        console.log(err)
        res.send("Error loading home")
    }
})

// ================= ADD SLIDER =================
app.post('/addslider', upload.single('sliderImage'), async (req, res) => {
    try {

        const { sliderTitle, sliderCaption } = req.body
        const sliderImage = req.file ? req.file.filename : ""

        const result = new Slider({
            sliderTitle,
            sliderCaption,
            sliderImage
        })

        await result.save()

        return res.send(`
        <script>
        alert("Image Added Successfully");
        window.location.href='/home'   // ✅ fixed
        </script>
        `)

    } catch (err) {
        console.log(err)
        res.send("Error")
    }
})
//delete
// delete

const fs = require('fs')
const path = require('path')

// ✅ DELETE SLIDER
app.get('/delete/:id', async (req, res) => {
    try {
        const id = req.params.id

        // 🔍 find slider first
        const data = await Slider.findById(id)

        if (!data) {
            return res.send("Slider not found")
        }

        // 🔥 delete image from folder
        if (data.sliderImage) {
            const imagePath = path.join(__dirname, 'public/upload/', data.sliderImage)

            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath)
                console.log("Image deleted:", imagePath)
            } else {
                console.log("Image file not found")
            }
        }

        // 🔥 delete from DB
        await Slider.findByIdAndDelete(id)

        res.redirect('/view_slider')

    } catch (err) {
        console.log("DELETE ERROR:", err)
        res.send("Error deleting slider")
    }
})
// VIEW 
app.get('/view_slider', async (req, res) => {
    try {
        const result = await Slider.find()
        res.render('view_slider', { data: result }) 
    } catch (err) {
        console.log(err)
        res.send("Error")
    }
})

//edit
app.get('/editslider/:id', async (req, res) => {
    const data = await Slider.findById(req.params.id)
    res.render('editslider', { data })
})

app.post('/update_slider/:id', upload.single('sliderImage'), async (req, res) => {
    try {
        const { sliderTitle, sliderCaption } = req.body

        let updateData = {
            sliderTitle,
            sliderCaption
        }

        if (req.file) {
            updateData.sliderImage = req.file.filename
        }

        await Slider.findByIdAndUpdate(req.params.id, updateData)

        res.redirect('/view_slider')

    } catch (err) {
        console.log(err)
        res.send("Error updating slider")
    }
})

app.listen(PORT, HOST, () => {
    console.log(`Server running at http://${HOST}:${PORT}`)
})