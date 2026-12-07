import './spinner.css';

function Spinner() {
  return (
    <div className="spinner" role="status">
      <span className="spinner__indicator" aria-hidden="true"></span>
      <span className="visually-hidden">Loading offers...</span>
    </div>
  );
}

export default Spinner;
