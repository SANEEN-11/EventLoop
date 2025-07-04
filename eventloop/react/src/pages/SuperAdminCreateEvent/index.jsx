import { useState } from "react";
import "./style.css";
import Navbar from "../../component/Navbar";
import { useNavigate } from "react-router";
const SuperAdminCreateEvent = () => {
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
  const [collegeName, setCollegeName] = useState("");
  const [zoom, setZoom] = useState(1);
  const navigate = useNavigate();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split("T")[0];

  const tags = [
    "debate",
    "workshop",
    "conference",
    "seminar",
    "networking",
    "training",
    "meetup",
    "webinar",
    "exhibition",
    "competition",
  ];

  const toggleTagsVisibility = () => {
    setTagsVisible(!tagsVisible);
  };

  const selectTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handlePosterUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        setPoster(event.target.result);
      };
      reader.onerror = () => {
        alert("Error uploading poster. Please try again.");
      };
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

  const handleSubmit = async () => {
    if (!eventName || !startDate || !startTime || !description || !collegeName) {
      alert("Please fill in all required fields!");
      return;
    }

    try {
      const start = new Date(`${startDate}T${convertTo24Hr(startTime, startAmPm)}`);
      const end = endDate
        ? new Date(`${endDate}T${convertTo24Hr(endTime, endAmPm)}`)
        : start;

      const payload = {
        title: eventName,
        start_datetime: start.toISOString(),
        end_datetime: end.toISOString(),
        description,
        tags: selectedTags,
        slots: parseInt(slots),
        poster_url: poster || "",
        created_by: 1,
        college_id: selectedCollegeId,
      };

      const response = await fetch("http://localhost:5000/superadmincreateevent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (response.ok) {
        alert(`Event created successfully! Event ID: ${result.event_id}`);
        navigate("/superadmin"); // ✅ add this line
      } else {
        alert(`Error: ${result.error || result.message || "Something went wrong"}`);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to create event.");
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

  return (
    <>
      <Navbar />
      <div>
        <section className="hero-section" style={{ marginTop: "50px" }}>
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
                  onChange={(e) => setEventName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label font-poppins">
                  College Name <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-input font-poppins"
                  placeholder="Enter college name"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                />
              </div>

              <label className="form-label font-poppins">Set the Dates</label>
              <div className="form-group">
                <input
                  type="date"
                  className="date-input font-poppins"
                  value={startDate || ""}
                  onChange={(e) => setStartDate(e.target.value)}
                  min={minDate}
                />
              </div>
              <br />
              <div className="form-group">
                <input
                  type="date"
                  className="date-input font-poppins"
                  value={endDate || ""}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate || minDate}
                />
              </div>

              <div className="form-group">
                <label className="form-label font-poppins">
                  Event Timings?
                </label>
                <div className="time-inputs">
                  <div className="time-group">
                    <input
                      type="text"
                      className="time-input font-poppins"
                      placeholder="HH:MM"
                      maxLength="5"
                      value={startTime}
                      onChange={(e) =>
                        formatTime(e.target.value, setStartTime)
                      }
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
                <label className="form-label font-poppins">
                  Slots Available
                </label>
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
                  {selectedTags.length > 0
                    ? selectedTags.join(", ")
                    : "Select Tags"}
                </div>
                <div
                  className="tags-list"
                  style={{ display: tagsVisible ? "block" : "none" }}
                >
                  {tags.map((tag) => (
                    <div
                      key={tag}
                      className={`tag-item font-poppins ${selectedTags.includes(tag) ? "selected" : ""
                        } ${tag === "debate" || tag === "workshop" ? tag : ""}`}
                      onClick={() => selectTag(tag)}
                    >
                      {tag}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="right-column col-10 offset-1">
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
                  onKeyDown={(e) =>
                    e.key === "Enter" && document.getElementById("posterInput")?.click()
                  }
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
                    <div
                      className="upload-icon"
                      style={{
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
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
              </div>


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
              <button className="btn btn-danger font-poppins"
              onClick={()=>navigate ("/search")}>DELETE</button>
              <button
                className="btn btn-primary font-poppins"
                onClick={handleSubmit}
                
              >
                CONFIRM
              </button>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default SuperAdminCreateEvent;
