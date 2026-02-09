let mediaRecorder;
let recordedChunks = [];

window.startScreenRecording = async () => {
    const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream);

    mediaRecorder.ondataavailable = event => {
        if (event.data.size > 0) recordedChunks.push(event.data);
    };

    mediaRecorder.start();
};

window.stopScreenRecording = () => {
    return new Promise(resolve => {
        mediaRecorder.onstop = () => {
            const blob = new Blob(recordedChunks, { type: 'video/webm' });
            resolve(blob);
        };
        mediaRecorder.stop();
    });
};

window.uploadBlob = async (blob, filename) => {
    if (!blob || !(blob instanceof Blob)) {
        console.error("Invalid blob:", blob);
        return;
    }

    if (typeof filename !== "string" || filename.trim() === "") {
        filename = "screenrecord.webm";
    }

    const formData = new FormData();
    formData.append("file", blob, filename);

    try {
        const response = await fetch("https://localhost:7125/api/upload", {
            method: "POST",
            body: formData
        });

        if (!response.ok) {
            throw new Error(`Upload failed: ${response.statusText}`);
        }

        console.log("Upload successful");
    } catch (err) {
        console.error("Upload error:", err);
    }
};