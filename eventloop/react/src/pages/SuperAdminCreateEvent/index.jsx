import { useState } from "react";
import "./style.css";
import Navbar from "../../component/Navbar";
import { useNavigate } from "react-router-dom";

const Create = () => {
  const [tagsVisible, setTagsVisible] = useState(true);
  const [selectedTags, setSelectedTags] = useState([]);
  const [eventName, setEventName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [startAmPm, setStartAmPm] = useState("AM");
  const [endTime, setEndTime] = useState("");
  const [endAmPm, setEndAmPm] = useState("PM");
  const [description, setDescription] = useState("");
  const [poster, setPoster] = useState(null);
  const [slots, setSlots] = useState(100);
  const [zoom, setZoom] = useState(1);
  const navigate = useNavigate();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  const tags = [
    "debate", "workshop", "conference", "seminar", "networking",
    "training", "meetup", "webinar", "exhibition", "competition",
  ];

  const toggleTagsVisibility = () => setTagsVisible(!tagsVisible);

  const selectTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handlePosterUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => setPoster(event.target.result);
      reader.onerror = () => alert("Error uploading poster. Please try again.");
      reader.readAsDataURL(file);
    }
  };

  const formatTime = (value, setter) => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length >= 2) {
      let hours = cleaned.substring(0, 2);
      let minutes = cleaned.substring(2, 4);
      if (parseInt(hours) > 12) hours = "12";
      if (parseInt(hours) === 0) hours = "01";
      if (parseInt(minutes) > 59) minutes = "59";
      setter(hours + (minutes ? ":" + minutes : ""));
    } else {
      setter(cleaned);
    }
  };

  const convertTo24Hr = (time, ampm) => {
    const [hours, minutes] = time.split(":");
    let hr = parseInt(hours);
    const min = minutes || "00";
    if (ampm === "PM" && hr !== 12) hr += 12;
    if (ampm === "AM" && hr === 12) hr = 0;
    return `${String(hr).padStart(2, "0")}:${min.padStart(2, "0")}:00`;
  };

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

    if (!startDate || !startTime || !description) {
      alert("Please fill in all required fields!");
      return;
    }

    try {
      const start = new Date(
        `${startDate}T${convertTo24Hr(startTime, startAmPm)}`
      );
      const end = endDate
        ? new Date(`${endDate}T${convertTo24Hr(endTime, endAmPm)}`)
        : null;

      const payload = {
        title: eventName,
        start_datetime: start.toISOString(),
        end_datetime: end ? end.toISOString() : start.toISOString(),
        description,
        tags: selectedTags,
        slots: parseInt(slots),
        poster_url: poster || "",
        created_by: 1,
        college_id: 101,
      };

     const response = await fetch("http://127.0.0.1:5000/superadmincreateevent", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    title: eventName,
    start_datetime: start.toISOString(),
    end_datetime: end ? end.toISOString() : start.toISOString(),
    description,
    tags: selectedTags,  // ✅ Array of strings
    slots: parseInt(slots),
    poster_url: poster || "",
    created_by: 1,
    college_id: 101,
  }),
});




      const result = await response.json();
      if (response.ok) {
        alert(`Event created successfully! Event ID: ${result.event_id}`);
      } else {
        alert(`Error: ${result.message || "Something went wrong"}`);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to create event.");
    }
  };

  return (
    <>
      <Navbar />
      <div>
        <section className="hero-section" style={{ paddingTop: "80px" }}>
          <h1 className="hero-title font-poppins">Create your Own Event</h1>
        </section>

        <main className="main-container">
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

              <label className="form-label font-poppins">Set the Dates</label>
              <div className="form-group">
                <input
                  type="date"
                  className="date-input font-poppins"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  min={minDate}
                />
              </div>

              <br />
              <div className="form-group">
                <input
                  type="date"
                  className="date-input font-poppins"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || minDate}
                />
              </div>

              <div className="form-group">
                <label className="form-label font-poppins">Event Timings?</label>
                <div className="time-inputs">
                  <div className="time-group">
                    <input
                      type="text"
                      className="time-input font-poppins"
                      placeholder="HH:MM"
                      maxLength="5"
                      value={startTime}
                      onChange={(e) => formatTime(e.target.value, setStartTime)}
                    />
                    <select
                      className="ampm-select font-poppins"
                      value={startAmPm}
                      onChange={(e) => setStartAmPm(e.target.value)}
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>

                  <span className="time-separator font-poppins">—</span>

                  <div className="time-group">
                    <input
                      type="text"
                      className="time-input font-poppins"
                      placeholder="HH:MM"
                      maxLength="5"
                      value={endTime}
                      onChange={(e) => formatTime(e.target.value, setEndTime)}
                    />
                    <select
                      className="ampm-select font-poppins"
                      value={endAmPm}
                      onChange={(e) => setEndAmPm(e.target.value)}
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>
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

              <div className="form-group tags-section">
                <div
                  className="tags-dropdown font-poppins"
                  onClick={toggleTagsVisibility}
                >
                  {selectedTags.length > 0 ? selectedTags.join(", ") : "Select Tags"}
                </div>
                <div
                  className="tags-list"
                  style={{ display: tagsVisible ? "block" : "none" }}
                >
                  {tags.map((tag) => (
                    <div
                      key={tag}
                      className={`tag-item font-poppins ${selectedTags.includes(tag) ? "selected" : ""}`}
                      onClick={() => selectTag(tag)}
                    >
                      {tag}
                    </div>
                  ))}
                </div>
              </div>

             
            </div>

            <div className="form-group poster-section">
              <label className="form-label font-poppins">Event Poster</label>
              <div
                className="poster-upload"
                style={{ 
                  aspectRatio: "9/16",
                  width: "200px",
                  overflow: "hidden",
                  position: "relative"
                }}
                onClick={() => document.getElementById("posterInput")?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && document.getElementById("posterInput")?.click()}
              >
                {poster ? (
                  <div className="poster-preview-wrapper" style={{ width: "100%", height: "100%" }}>
                    <img
                      src={poster}
                      alt="Event Poster"
                      className="poster-preview-image"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transform: `scale(${zoom})`,
                        transformOrigin: "center center",
                      }}
                    />
                    <button
                      className="remove-poster-button"
                      style={{ position: "absolute", top: "10px", right: "10px" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPoster(null);
                        setZoom(1);
                      }}
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <div className="upload-icon" style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    🖼️
                  </div>
                )}
                
              </div>

              <input
                type="file"
                id="posterInput"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handlePosterUpload}
              />

              {poster && (
                <div className="form-group mt-3">
                  <label className="form-label font-poppins">Zoom Poster</label>
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.1"
                    value={zoom}
                    onChange={(e) => setZoom(e.target.value)}
                    className="form-range"
                  />
                </div>
              )}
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
              <button
                className="btn btn-danger font-poppins"
                onClick={() => navigate("/collegeadmin")}
              >
                DELETE
              </button>

              <button className="btn btn-primary font-poppins" onClick={handleSubmit}>
                CONFIRM
              </button>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default Create;