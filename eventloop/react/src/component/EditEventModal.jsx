import { useState, useEffect } from "react";
import axios from "axios";

function EditEventModal({ show, handleClose, data,event_id}) {
  
  const [eventName, setEventName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [startAmPm, setStartAmPm] = useState("AM");
  const [endTime, setEndTime] = useState("");
  const [endAmPm, setEndAmPm] = useState("PM");
  const [description, setDescription] = useState("");
  const [slots, setSlots] = useState(1);

  useEffect(()=>{
    if(show){
     setEventName(data.title)
     setStartDate(data.start_datetime)
     setEndDate(data.end_datetime)
     setDescription(data.description)
     setSlots(data.slots)
    }
  },[show])
    
  // const convertTo24Hr = (time, ampm) => {
  //   const [hours, minutes] = time.split(":");
  //   let hr = parseInt(hours);
  //   const min = minutes || "00";
  //   if (ampm === "PM" && hr !== 12) hr += 12;
  //   if (ampm === "AM" && hr === 12) hr = 0;
  //   return `${String(hr).padStart(2, "0")}:${min.padStart(2, "0")}:00`;
  // };
 const handleSubmit = async () => {
    const nameRegex = /^[A-Za-z0-9][A-Za-z0-9\s]*$/;
 
    if (!eventName.trim()) {
      alert("Event name cannot be empty or just spaces!");
      return;
    }
 
    if (!nameRegex.test(eventName.trim())) {
      alert("Event name must start with a letter or number and contain only letters, numbers, and spaces.");
      return;
    }
 
    if (!startDate || !description) {
      alert("Please fill in all required fields!");
      return;
    }
 
    try {
      // const start = new Date(
      //   `${startDate}T${convertTo24Hr(startTime, startAmPm)}`
      // );
      // const end = endDate
      //   ? new Date(`${endDate}T${convertTo24Hr(endTime, endAmPm)}`)
      //   : null;
 
      const payload = {
        title: eventName,
        start_datetime: startDate,
        end_datetime: endDate,
        description,
        slots: parseInt(slots)
      };
 
      const response = await fetch(`http://127.0.0.1:5000/editevent/${event_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
 
      const result = await response.json();
      if (response.ok) {
        alert("Event updated successfully!");
      } else {
        alert(`Error: ${result.message || "Something went wrong"}`);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to create event.");
    }
  };
   const tags = [
    "debate", "workshop", "conference", "seminar", "networking",
    "training", "meetup", "webinar", "exhibition", "competition",
  ];

   const handleBackdropClick = (e) => {
    if (e.target.classList.contains("modal")) {
      handleClose();
    }
  };

  const selectTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };
  
  return (
    <div
      className={`modal fade ${show ? "show d-block" : ""}`}
      onClick={handleBackdropClick}
      tabIndex="-1"
    >
      <div className="modal-dialog modal-dialog-centered modal-xl">
        <div className="modal-content bg-light text-black rounded-4">
          <div className="modal-header border-0">
            <h5 className="modal-title">Edit Event</h5>
            <button
              type="button"
              className="btn-close"
              onClick={handleClose}
            ></button>
          </div>
          <div className="modal-body bg-light px-4">
            <div className="form-container my-1">
            <div className="left-column offset-1">
              <div className="form-group">
                <label className="form-label font-poppins">
                  What's the name of your Event?
                </label>
                <input
                  type="text"
                  className="form-input font-poppins"
                  placeholder="Enter event name"
                  value={eventName}
                  onChange={(e) => {
                    const input = e.target.value;
                    if (input === "" || /^[^\s]/.test(input)) {
                      setEventName(input);
                    }
                  }}
                />
              </div>
 
              <label className="form-label font-poppins">Set the Date and Time</label>
              <div className="form-group">
                <input
                  type="datetime-local"
                  className="date-input font-poppins"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  // min={minDate}
                />
              </div>
 
              <br />
              <div className="form-group">
                <input
                  type="datetime-local"
                  className="date-input font-poppins"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  // min={startDate || minDate}
                />
              </div>
 
              <div className="form-group">
                <label className="form-label font-poppins">Slots Available</label>
                <input
                  type="number"
                  className="form-input font-poppins"
                  placeholder="Enter number of slots"
                  value={slots}
                  onChange={(e) => setSlots(e.target.value)}
                  min="1"
                />
              </div>
            </div>
 
            <div className="right-column col-10 offset-1">
              <div className="form-group">
                <label className="form-label font-poppins">Description</label>
                <textarea
                  className="description-textarea font-poppins"
                  placeholder="Enter event description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
 
            <div className="form-actions">
              <button className="btn btn-danger font-poppins" onClick={handleClose}>CANCEL</button>
              <button className="btn btn-primary font-poppins" 
              onClick={handleSubmit}
              >
                CONFIRM
              </button>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditEventModal;
