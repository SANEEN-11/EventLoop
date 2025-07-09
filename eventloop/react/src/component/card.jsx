function Card({ count, label, icon }) {
  return (
    <div className="col-md-4">
      <div className="card shadow-sm p-3 d-flex flex-row justify-content-between align-items-center" 
      style={{ borderRadius: "20px", height: "100px" }}>
        <div>
          <h4 className="mb-0 fw-bold">{count}</h4>
          <small className="text-muted">{label}</small>
        </div>
        <div className="bg-light rounded-circle p-2">
          <img src={icon} alt={label} style={{
                      width: "50px",
                      height: "50px",
                      objectFit: "contain",
                    }} />
        </div>
      </div>
    </div>
  );
}

export default Card;
