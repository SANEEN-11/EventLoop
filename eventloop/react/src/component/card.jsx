function Card({ count, label, icon }) {
  return (
    <div className="col-md-4">
      <div className="card shadow-sm p-3 d-flex flex-row justify-content-between align-items-center" style={{ borderRadius: '20px' }}>
        <div>
          <h4 className="mb-0 fw-bold">{count}</h4>
          <small className="text-muted">{label}</small>
        </div>
        <div className="bg-light rounded-circle p-2">
          <img src={icon} width="43" alt={label} />
        </div>
      </div>
    </div>
  );
}

export default Card;
