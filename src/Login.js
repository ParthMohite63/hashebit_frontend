import React, { useState, useRef } from "react";
import axios from "axios";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState(null);
  const [liveImage, setLiveImage] = useState(null);
  const [msg, setMsg] = useState("");
  const [locked, setLocked] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const startCamera = async () => {
    try {
      if (!videoRef.current) return;
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      videoRef.current.srcObject = stream;
    } catch (err) {
      console.error("Could not start camera:", err);
      setMsg("Unable to access camera");
    }
  };

  const capturePhoto = () => {
    if (!canvasRef.current || !videoRef.current) {
      console.warn("Canvas or video element missing when capturing photo");
      return;
    }

    const context = canvasRef.current.getContext("2d");
    context.drawImage(videoRef.current, 0, 0, 300, 200);

    const imageData = canvasRef.current.toDataURL("image/png");
    setLiveImage(imageData);

    // STOP CAMERA (FREEZE EFFECT)
    const stream = videoRef.current.srcObject;
    if (stream) {
      const tracks = stream.getTracks();
      tracks.forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);

    if (image) formData.append("user_image", image);
    if (liveImage) formData.append("live_image", liveImage);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        formData
      );

      setMsg(res.data.msg);
      setLocked(false);
    } catch (err) {
      const errorMsg = err.response?.data?.msg || "Server error";
      setMsg(errorMsg);

      if (errorMsg.includes("Locked")) {
        setLocked(true);
      }
    }
  };

  return (
    <div style={{ width: 350, margin: "80px auto", textAlign: "center" }}>
      <h2>Exam Portal Login</h2>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          required
          onChange={(e) => setEmail(e.target.value)}
        /><br /><br />

        <input
          type="password"
          placeholder="Password"
          required
          onChange={(e) => setPassword(e.target.value)}
        /><br /><br />

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
        /><br /><br />

        <h4>OR Take Live Photo</h4>

        <button type="button" onClick={startCamera}>
          Start Camera
        </button><br /><br />

        <video ref={videoRef} width="300" height="200" autoPlay></video><br />
        <canvas ref={canvasRef} width="300" height="200" style={{ display: "none" }} />

        <button type="button" onClick={capturePhoto}>
          Capture
        </button>

        {liveImage && (
          <div>
            <h4>Captured Photo:</h4>
            <img src={liveImage} width="300" alt="Captured" />
          </div>
        )}

        <br /><br />
        <button type="submit">Login</button>
      </form>

      <p>{msg}</p>

      {locked && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: "rgba(0,0,0,0.6)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center"
        }}>
          <div style={{ background: "red", padding: 20, color: "white" }}>
            🚫 Account Locked
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;