import React, { useMemo } from "react";
import PropTypes from "prop-types";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
EditorMode.propTypes = {
  onChange: PropTypes.func,
  value: PropTypes.string,
};

function EditorMode(props) {
  const { onChange, value } = props;

  return (
    <div className="bg-white">
      <ReactQuill value={value} onChange={onChange} theme="snow"></ReactQuill>
    </div>
  );
}

export default EditorMode;
