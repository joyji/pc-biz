<template>
  <component :is="_renderAddressPickerP" />
</template>
<script setup lang="jsx">
import { Icon } from "../../index";
import classnames from "classnames";
import PickerCta from "./pickercta";
import { getValue } from "../tool";
/* eslint-disable */
import { Teleport, onMounted, watch } from "vue";

const { valueNullHolder, readingInfoUnderLine, _prefix } = inject(
  "GLOBAL_CONFIG",
  {}
);
const props = defineProps({
  id: {
    type: String,
  },
  //是否是只读文本
  reading: {
    type: Boolean,
  },
  //是否只读
  readOnly: {
    type: Boolean,
  },
  //组件的模板数据
  item: {
    type: Object,
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type: Boolean,
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type: String,
  },
  //组件的值
  value: {
    type: [String, Object],
    default: ''
  },
  //改变组件的值时触发事件
  onChange: {
    type: Function,
  },
  //设置表单状态的函数（内部使用）
  setFormState: {
    type: Function
  },
});

const state = reactive({
  icon: "down",
  dropDown: "down",
  value: getValue(props.value) || "",
  popStyle: {},
});

const addressCtaRef = ref(null);
onMounted(() => {
  let address = addressCtaRef.value?.getBoundingClientRect()
  if (address) {
    state.popStyle = {
        left:address.left - 1+'px',
        top:address.top + 5+'px',
        width:address.width + 2+'px'
    }
  }
})

watch(
  () => props.value,
  (newValue, oldValue) => {
    if (newValue) {
      const nextValue = getValue(newValue);
      if (nextValue !== oldValue) {
        state.value = nextValue;
      }
    } else {
      state.value = "";
    }
  }
);


const handleClick = (e) => {
  e.stopPropagation();
  resetPopStyle()
  const position = addressCtaRef.value.compareDocumentPosition(e.target);
  if (!props.readOnly && position === 20) {
    if (state.icon !== "closecircle") {
      state.icon = state.icon === "down" ? "up" : "down";
      state.dropDown = state.dropDown === "down" ? "up" : "down";
    } else {
      state.value = "";
      state.icon = "down";
    }
  }
};
const resetPopStyle = () => {
  let address = addressCtaRef.value.getBoundingClientRect();
  let addressWidth = document.defaultView.getComputedStyle(addressCtaRef.value);
  state.popStyle = {
    left: address.x+'px',
    top: address.y+'px',
    width: (addressWidth.width || addressWidth.clientWidth)+'px',
  };
};

const handleDropDown = (target) => {
  if (
    target.id !== `custom-select-input${props.id}` &&
    `custom-select-iconCta${props.id}` !== target.id
  ) {
    state.dropDown = "down";
    state.icon = "down";
  }
};

const handleValueChange = (value) => {
  state.value = value;
};

const _serializeParam = (params = {}, field) => {
  let str = "";
  if (typeof params === "string") {
    str = params;
  } else {
    if (Array.isArray(params) && field) {
      params.forEach((p) => {
        if (typeof p === "string" || typeof p === "number") {
          str = `${str};${field}=${p}`;
        }
      });
    } else {
      Object.keys(params).forEach((p) => {
        if (Array.isArray(params[p])) {
          str = `${str};${_serializeParam(params[p], p)}`;
        } else {
          str = `${str};${p}=${params[p]}`;
        }
      });
    }
  }
  return encodeURIComponent(str.replace(/^;/g, ""));
};

const handleMouseOver = () => {
  if (state.value) {
    state.icon = "closecircle";
  }
};
const handleMouseOut = () => {
  if (state.value) {
    state.icon = state.dropDown;
  }
};

const _renderAddressPickerP = () => {
  const valueHolder = props.valuenullholder
    ? props.valuenullholder
    : valueNullHolder;
  const styleObj = props.item &&
    props.item.elementUIHint.htmlStyle && {
      ...JSON.parse(props.item.elementUIHint.htmlStyle),
    };
  const classes = classnames({
    [`${_prefix}-readonly-input`]: props.readOnly,
    "custom-select-input": true,
  });
  const onChange = (value) => {
    props.onChange && props.onChange(value);
  }
  const clProps = {
    id: props.id,
    joint: props.joint || true,
    dropDown: state.dropDown,
    value: state.value,
    item: props.item,
    resetValue: handleValueChange,
    onChange: onChange,
    resetDropDown: handleDropDown,
    setFormState: props.setFormState
  };
  if (props.reading) {
    const retStyle = !props.isTable
      ? {
          paddingBottom: "10px",
          height: "auto",
          lineHeight: "22px",
          paddingTop: "10px",
          whiteSpace: "pre-wrap",
          wordWrap: "break-word",
        }
      : {};
    return !props.isTable && !state.value ? (
      <div
        class={`${_prefix}-under-line-${readingInfoUnderLine}`}
        style={{ color: "rgba(150,150,150,0.4)" }}
      >
        {valueHolder}
      </div>
    ) : (
      <div
        class={`${_prefix}-under-line-${
          !props.isTable && readingInfoUnderLine
        }`}
        style={retStyle}
      >
        {state.value}
      </div>
    );
  }
  return (
    <div
      id={`address-com-${props.id}`}
      class="custom-select"
      style={{ ...styleObj }}
      ref={addressCtaRef}
    >
      <input
        id={`custom-select-input${props.id}`}
        class={classes}
        readOnly={true}
        value={state.value}
        title={state.value}
        disableColor={!props.readOnly}
        onClick={handleClick}
      />
      <span
        style={{ visibility: props.readOnly ? "hidden" : "visible" }}
        class={`custom-select-toggle${
          state.icon === "down" || state.icon === "up" ? "" : "close"
        }`}
      >
        <Icon
          id={`custom-select-iconCta${props.id}`}
          type={state.icon === 'down' ? 'Icon-Form-Direction-Small-Down': 'Icon-Form-Direction-Small-Up'}
          onClick={handleClick}
          onMouseout={handleMouseOut}
          onMouseover={handleMouseOver}
        />
      </span>
      {
        !props.reading ? <Teleport to={document.body}>
            <div style={{position: 'absolute', ...state.popStyle}}>
              <PickerCta {...clProps} initValue={props.value}/>
            </div>
          </Teleport> : null
      }
    </div>
  );
};
</script>
<style lang="less">
@import url("../style/index.less");
</style>
