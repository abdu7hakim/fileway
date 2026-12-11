const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const http = require('http');
const crypto = require('crypto');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*' }
});

// Yuklangan fayllar saqlanadigan papka
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/uploads', express.static(uploadDir));

const wayDropDir = path.join(__dirname, 'waydrop_uploads');
if (!fs.existsSync(wayDropDir)) {
    fs.mkdirSync(wayDropDir);
}
const wayDropManifestPath = path.join(__dirname, 'waydrop-files.json');
const wayDropTtlMs = 60 * 60 * 1000;

function getOriginalName(filename) {
    const safeName = path.posix.basename(filename.replace(/\\/g, '/'));
    return safeName && safeName !== '.' && safeName !== '..' ? safeName : 'file';
}

function readWayDropFiles() {
    if (!fs.existsSync(wayDropManifestPath)) {
        return [];
    }

    const manifest = fs.readFileSync(wayDropManifestPath, 'utf8').replace(/^\uFEFF/, '');
    const files = JSON.parse(manifest);
    if (!Array.isArray(files)) {
        throw new Error('WayDrop manifest faylida ro‘yxat bo‘lishi kerak.');
    }
    return files;
}

let wayDropFiles = readWayDropFiles();
let wayDropCleanupInProgress = false;

function saveWayDropFiles(files) {
    fs.writeFileSync(wayDropManifestPath, JSON.stringify(files, null, 2));
}

function toPublicWayDropFile(file) {
    return {
        id: file.id,
        name: file.name,
        size: file.size,
        uploadedAt: file.uploadedAt,
        expiresAt: file.expiresAt,
    };
}

async function cleanupExpiredWayDropFiles() {
    if (wayDropCleanupInProgress) {
        return;
    }

    wayDropCleanupInProgress = true;
    try {
        const now = Date.now();
        const expiredFiles = wayDropFiles.filter(
            (file) => new Date(file.expiresAt).getTime() <= now,
        );
        if (expiredFiles.length === 0) {
            return;
        }

        for (const file of expiredFiles) {
            const storageName = path.basename(file.storageName);
            if (storageName !== file.storageName) {
                throw new Error('WayDrop manifestida fayl nomi noto‘g‘ri.');
            }

            try {
                await fs.promises.unlink(path.join(wayDropDir, storageName));
            } catch (error) {
                if (error.code !== 'ENOENT') {
                    throw error;
                }
            }
        }

        const remainingFiles = wayDropFiles.filter(
            (file) => new Date(file.expiresAt).getTime() > now,
        );
        saveWayDropFiles(remainingFiles);
        wayDropFiles = remainingFiles;
    } finally {
        wayDropCleanupInProgress = false;
    }
}

const wayDropStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, wayDropDir);
    },
    filename: (req, file, cb) => {
        const originalName = getOriginalName(file.originalname);
        cb(null, `${crypto.randomUUID()}${path.extname(originalName)}`);
    }
});
const upload = multer({ storage: wayDropStorage });

app.post('/api/waydrop', upload.single('file'), (req, res, next) => {
    if (!req.file) {
        return res.status(400).json({ message: 'Fayl yuklanmadi' });
    }

    const uploadedAt = new Date();
    const record = {
        id: crypto.randomUUID(),
        name: getOriginalName(req.file.originalname),
        storageName: req.file.filename,
        size: req.file.size,
        uploadedAt: uploadedAt.toISOString(),
        expiresAt: new Date(uploadedAt.getTime() + wayDropTtlMs).toISOString(),
    };
    const nextFiles = [...wayDropFiles, record];

    try {
        saveWayDropFiles(nextFiles);
        wayDropFiles = nextFiles;
        return res.status(201).json({ file: toPublicWayDropFile(record) });
    } catch (error) {
        try {
            fs.unlinkSync(req.file.path);
        } catch (cleanupError) {
            if (cleanupError.code !== 'ENOENT') {
                return next(cleanupError);
            }
        }
        return next(error);
    }
});

app.get('/api/waydrop/files', async (req, res, next) => {
    try {
        await cleanupExpiredWayDropFiles();
        const now = Date.now();
        const activeFiles = wayDropFiles
            .filter((file) => new Date(file.expiresAt).getTime() > now)
            .map(toPublicWayDropFile);
        return res.json(activeFiles);
    } catch (error) {
        return next(error);
    }
});

cleanupExpiredWayDropFiles().catch((error) => {
    console.error('WayDrop muddati o‘tgan fayllarni tozalashda xatolik:', error);
});
const wayDropCleanupTimer = setInterval(() => {
    cleanupExpiredWayDropFiles().catch((error) => {
        console.error('WayDrop muddati o‘tgan fayllarni tozalashda xatolik:', error);
    });
}, 60 * 1000);
wayDropCleanupTimer.unref();

// Multer sozlamalari (faylni qanday saqlash)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, getOriginalName(file.originalname));
    }
});
const regularUpload = multer({ storage: storage });


// Fayl yuklash endpointi (Frontend shu yerga so'rov yuboradi)
app.post('/api/upload', regularUpload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'Fayl yuklanmadi' });
    }
    io.emit('new_file', {
        name: req.file.originalname,
        size: req.file.size
    });
    res.json({ 
        message: 'Fayl muvaffaqiyatli yuklandi', 
        file: req.file 
    });
});

// Barcha yuklangan fayllar ro'yxatini olish
app.get('/api/files', (req, res) => {
    fs.readdir(uploadDir, (err, files) => {
        if (err) return res.status(500).json({ message: 'Xatolik' });
        
        const fileList = files.map(filename => {
            const stats = fs.statSync(path.join(uploadDir, filename));
            return {
                name: filename,
                size: stats.size,
                date: stats.birthtime
            };
        });
        res.json(fileList);
    });
});

// Faylni yuklab olish (Download)
app.get('/api/download/:filename', (req, res) => {
    const file = path.join(uploadDir, req.params.filename);
    if (fs.existsSync(file)) {
        res.download(file);
    } else {
        res.status(404).json({ message: 'Fayl topilmadi' });
    }
});

// Serverni ishga tushirish
const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server http://0.0.0.0:${PORT} da ishlayapti`);
});