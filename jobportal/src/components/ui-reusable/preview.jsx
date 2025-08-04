import React, { useMemo } from "react";
import PropTypes from "prop-types";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.bubble.css";
PreviewMode.propTypes = {
  value: PropTypes.string,
};

function PreviewMode(props) {
  const { value } = props;

  return (
    <div className="bg-white">
      <ReactQuill value={value} theme="bubble" readOnly></ReactQuill>
    </div>
  );
}

export default PreviewMode;
