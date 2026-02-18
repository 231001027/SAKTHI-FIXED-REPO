const OptionDeselect = (props) => {
  const data = props.data;
  if (!data) return null;
  return (
    <div className="selected-option-list-item" style={{ height: "50px" }}>
      <span className="selected-option-label" style={{ fontSize: "small" }}>
        {data.name ?? String(data.id ?? "")}
      </span>
      <button
        className="selected-option-btn"
        style={{ height: "20px" }}
        onClick={props.delete}
      >
        &#x2715;
      </button>
    </div>
  );
};

const MultiOptionInput = (props) => {
  const selectedIds = props.data?.[props.index]?.value || [];
  const selectedNames = selectedIds
    .map((id) => props.options?.find((o) => o.id == id)?.name)
    .filter(Boolean)
    .join(", ");
  const placeholderText = selectedNames || "select option";

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.value == "select") return;
    let datae = JSON.parse(JSON.stringify(props.data));
    let data = datae[props.index];
    data.value.push(e.target.value);
    props.setDataState(datae);
    e.target.value = "select"; // keep dropdown showing the first option (selected names or "select option")
  };
  const deleteOption = (e) => {
    let datae = JSON.parse(JSON.stringify(props.data));
    let data = datae[props.index];
    var index = data.value.indexOf(e);
    if (index !== -1) {
      data.value.splice(index, 1);
    }
    props.setDataState(datae);
  };

  return (
    <div
      style={{
        width: "100%",
      }}
    >
      <div className="multi-option-input">
        <span className="multi-option-label">{props.label + " :"}</span>
        <select
          className="multi-option-box"
          name={props.name}
          id={props.name}
          value="select"
          onChange={handleChange}
        >
          <option value="select">{placeholderText}</option>
          {props.options?.map((element) => {
            if (
              selectedIds.filter((ele) => ele == element.id).length === 0
            ) {
              return (
                <option key={element.id} value={element.id}>
                  {element.name}
                </option>
              );
            }
            return null;
          })}
        </select>
      </div>
      <div className="selected-option-list">
        {props.data?.[props.index]?.value
          ? props.data[props.index].value.map((element) => {
              const el = element;
              const option = props.options?.find((o) => o.id == el);
              if (option == null) return null;
              return (
                <OptionDeselect
                  key={el}
                  data={option}
                  delete={() => {
                    deleteOption(el);
                  }}
                />
              );
            })
          : null}
      </div>
    </div>
  );
};
MultiOptionInput.displayName = "MultiOptionInput";
export default MultiOptionInput;
