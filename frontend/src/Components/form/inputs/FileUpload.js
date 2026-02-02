import React, { useState } from 'react'
import axios from "axios";
import { API_BASE_URL } from "../../../config";

const FileUpload = (props) => {
    const [upstate, setUpstate] = useState(false);
    const [fupstate, setfUpstate] = useState(false);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Check if file is PDF
            if (file.type !== 'application/pdf') {
                alert('Please upload only PDF files.');
                e.target.value = ''; // Clear the input
                setfUpstate(false);
                return;
            }
            // Check file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                alert('File size should be less than 10MB.');
                e.target.value = ''; // Clear the input
                setfUpstate(false);
                return;
            }
        }
        setfUpstate(file);
    };

    const uploadFile = async (e) => {
        e.preventDefault()
        try {
            const formData = new FormData();
            formData.append("file", fupstate);
            
            // Use the correct API endpoint based on the system
            const apiPrefix = props.apiPrefix || '';
            const endpoint = `${API_BASE_URL}${apiPrefix}/file/${props.scheduleID}f@j${props.label}`;
            
            console.log("FileUpload - Uploading to:", endpoint);
            console.log("FileUpload - Schedule ID:", props.scheduleID);
            console.log("FileUpload - Label:", props.label);
            console.log("FileUpload - File:", fupstate);
            
            const response = await axios.post(endpoint, formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            
            console.log("FileUpload - Upload successful:", response.data);
            setUpstate(true);
        } catch (error) {
            console.error("FileUpload - Error uploading file:", error);
            console.error("FileUpload - Error response:", error.response?.data);
            alert(`Upload failed: ${error.response?.data || error.message}`);
        }
    }

    return (
        <>
        <div style={{ display: "flex" }}>
            <div className='fileuploa'>
                <div>
                    <label style={{ marginRight: "20px" }} className="text-input-label">{props.label + " :"}</label>
                    <input 
                        type="file" 
                        name={props.label} 
                        onChange={handleFileChange} 
                        accept=".pdf,application/pdf"
                        title="Select PDF file only"
                    />
                </div>
                <div> 
                    <button className='upbtn' onClick={uploadFile} disabled={!fupstate}>
                        upload
                    </button>
                    {upstate ? <label className='d' >done</label> : <label className='nd' >not done</label>}
                </div>
                {fupstate && (
                    <div style={{ marginTop: '5px', fontSize: '12px', color: '#666' }}>
                        Selected: {fupstate.name}
                    </div>
                )}
            </div>
        </div>
        <br></br>
        </>
    );
}
FileUpload.displayName = "FileUpload";
export default FileUpload;