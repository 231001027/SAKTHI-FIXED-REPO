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
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
            <input 
                type="file" 
                id={`file-${props.label}`}
                name={props.label} 
                onChange={handleFileChange}
                style={{ display: 'none' }}
            />
            <label 
                htmlFor={`file-${props.label}`} 
                style={{
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px'
                }}
            >
                Choose File
            </label>
            <span style={{ color: '#aaa', fontSize: '14px', fontStyle: 'italic' }}>
                {fupstate ? fupstate.name : "No file chosen"}
            </span>
            <button 
                onClick={uploadFile}
                style={{
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px'
                }}
            >
                upload
            </button>
            <span style={{ color: '#dc3545', fontSize: '14px', fontWeight: '500' }}>
                {upstate ? "done" : "not done"}
            </span>
        </div>
    );
}
FileUpload.displayName = "FileUpload";
export default FileUpload