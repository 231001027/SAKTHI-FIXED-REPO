import React, { useState } from 'react'
import axios from "axios";

const FileUpload = (props) => {
    const [upstate, setUpstate] = useState(false);
    const [fupstate, setfUpstate] = useState(false);

    const handleFileChange = (e) => {
        setfUpstate(e.target.files[0])
    };

    const uploadFile = async (e) => {
        e.preventDefault()
        try {
            const formData = new FormData();
            formData.append("file", fupstate);
            const response = await axios.post("http://" + window.location.hostname + ":8001/file/" + props.scheduleID + "f@j" + props.label, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            setUpstate(true)
        } catch (error) {
            console.error("Error uploading file:", error);
        }
    }

    return (
        <div className="file-upload-container">
            <input 
                type="file" 
                id={`file-${props.label}`}
                name={props.label} 
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />
            <label htmlFor={`file-${props.label}`} className="choose-file-btn">
                Choose File
            </label>
            <span className="file-status">
                {fupstate ? fupstate.name : "No file chosen"}
            </span>
            <button className="upload-btn" onClick={uploadFile}>
                upload
            </button>
            <span className="upload-status">
                {upstate ? "done" : "not done"}
            </span>
        </div>
    );
}
FileUpload.displayName = "FileUpload";
export default FileUpload