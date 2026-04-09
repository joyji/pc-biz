<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">
import { Input, InputNumber, DatePicker, Upload , Button } from 'ant-design-vue';

// import ReactJson from 'react-json-view';

const attrs = useAttrs();

const props = defineProps(["onChange","record"])
const _this = getCurrentInstance().proxy;
_this.onChangeThis = props.onChange;

const state = reactive({
 fileList:[],

});

const _jsonOnEdit=(record, data)=> {
  _this.onChangeThis && _this.onChangeThis(record, data['updated_src']);
}
const _jsonOnAdd=(record, data)=> {
  _this.onChangeThis && _this.onChangeThis(record, data['updated_src']);
}
const _jsonOnDelete=(record, data)=> {
  _this.onChangeThis && _this.onChangeThis(record, data['updated_src']);
}
const _valueOnChange=(record, e)=> {
  _this.onChangeThis && _this.onChangeThis(record, e.target.value);
}
const _valueOnChange2=(record, value)=> {
  _this.onChangeThis && _this.onChangeThis(record, value);
}
const _renderValue=(record)=> {
  const {
    dataType,
    defaultValue
  } = record;
  if (dataType === 'string') {
    return <Input defaultValue={defaultValue} onChange={e => _valueOnChange(record, e)} />;
  } else if (dataType === 'long' || dataType === 'int' || dataType === 'bigdecimal' || dataType === 'biginteger' || dataType === 'double' || dataType === 'float') {
    return <InputNumber onChange={e => _valueOnChange2(record, e)} />;
  } else if (dataType === 'date') {
    return <DatePicker />;
  } else if (dataType === '__file' || dataType === 'file') {
    const {
      fileList
    } = state;
    const props = {
      onRemove: file => {
      },
      beforeUpload: file => {
        nextTick(() => {
          _this.onChangeThis && _this.onChangeThis(record, state.fileList);
        });
        return false;
      },
      onChange: file => {
        // var fileArray = file['fileList'].filter((item, index) => index < file['fileList'].length - 1);
        // fileArray.push(file['file']);
        // _this.onChangeThis && _this.onChangeThis(record, fileArray);
      },
      fileList
    };
    return <Upload {...props}{...attrs}>
                    <Button>
                        <Icon type="upload" /> Select File
                    </Button>
                </Upload>;
  } else {
    // return <ReactJson
    //     src={dataType === 'list' ? [] : {}}
    //     defaultValue={null}
    //     onEdit={data => _jsonOnEdit(record, data)}
    //     onAdd={data => _jsonOnAdd(record, data)}
    //     onDelete={data => _jsonOnDelete(record, data)}
    //     iconStyle="square"
    //     name={null}
    // />;
    return <div></div>
  }
}

const render = ()=> {
  const {
    record
  } = props;
  const {
    dataType
  } = record;
  if (record) {
    return <div>
                    {_renderValue(record)}
                </div>;
  } else {
    return <Input />;
  }
}

</script>
<style lang='less'>

</style>
