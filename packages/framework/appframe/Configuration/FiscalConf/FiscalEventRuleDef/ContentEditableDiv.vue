<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">


const props = defineProps(["html", "onChange", "onContentChange", "onBlur", "onFocus", "nodeIndex", "onRangeChange", "style"])
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

_this.lastHtml = props.html;
_this.value = props.html;

const state = reactive({});

const handleInput = () => {
  const html = _this.contentDiv.innerHTML;
  _this.value = _this.contentDiv.innerText;
  const value = _this.value;
  props.onChange && _this.lastHtml !== html && props.onChange({
    target: {
      value,
      html
    }
  });
  props.onContentChange && _this.lastHtml !== html && props.onContentChange({
    target: {
      value,
      html
    }
  });
  _this.lastHtml = html;
}
const handleOnBlur = () => {
  props.onBlur && props.onBlur();
  handleInput();
}
const handleOnFocus = () => {
  props.onFocus && props.onFocus();
}
const shouldComponentUpdate = (nextProps) => {
  return nextProps.html !== _this.contentDiv.innerHTML;
}
const componentDidUpdate = () => {
  const {
    nodeIndex
  } = props;
  if (nodeIndex) {
    updateContentEditableRange(nodeIndex);
  }
}
const updateContentEditableRange = (nodeIndex) => {
  try {
    // 创建 Range 对象
    const range = new Range();
    // Range 起始位置
    range.setStart(_this.contentDiv, nodeIndex);
    // Range 结束位置
    range.setEnd(_this.contentDiv, nodeIndex);
    // 获取 selection 对象
    const selection = window.getSelection();
    // 添加光标选择的范围
    selection.removeAllRanges();
    selection.addRange(range);
    props.onRangeChange && props.onRangeChange();
  } catch (e) {
    console.error(e);
  }
}
const onPaste = () => {
  event.preventDefault();
  const clipboardData = event.clipboardData || window.clipboardData;
  // IE 兼容
  const plainText = clipboardData.getData('text').replace(/\s/g, ""); // 无格式文本
  // 防止插入标签 插入无格式文本
  document.execCommand('insertText', false, plainText);
  document.execCommand('paste', false, plainText); // IE 兼容
}
const onKeyDown = (event) => {
  // 禁止输入回车和空格
  if (event.keyCode === 32 || event.keyCode === 13) {
    event.preventDefault();
    return false;
  }
}

const render = () => {
  const {
    style = {
      width: '100%',
      minHeight: 60,
      maxHeight: 80,
      height: 'auto',
      overflowX: 'auto'
    },
    html
  } = props;
  return <div
      class='ant-input'
      contentEditable={true}
      id="contentEditable"
      onKeyDown={onKeyDown}
      style={style}
      ref={contentDiv => _this.contentDiv = contentDiv}
      onInput={handleInput}
      onBlur={handleOnBlur}
      onFocus={handleOnFocus}
      onPaste={onPaste}
      domPropsInnerHTML={html}
  >
  </div>;
}

</script>
<style lang='less'>

</style>
