<template>
  <component :is="renderInfo"></component>
</template>
<script setup lang="jsx">
import { Button, Modal, Spin,DevelopConsole,Icon,openModal } from '..'
import Form from './Form'
import {eventBus} from "@amix/tools"
import * as assistTool from '../datatable/assistTool'
import { nextTick, ref, Teleport } from 'vue'
import { getComponentLangData } from '../../utils/lang'
import { props as importedProps } from './props.js'
import * as dataForm from "../../utils/dataform";
import useInfoApi from './useInfoApi.jsx'
import InfoHeader from './InfoHeader'
import {cache} from '@amix/tools';
import {stringify} from 'flatted';//处理object对象内部存在循环引用，导致无法使用JSON.stringify
let _this = getCurrentInstance().proxy
const COMPONENT_NAME = 'RoDetailInfo'
defineOptions({
  name: COMPONENT_NAME,
})
const { buttonPermissionType, _prefix } = inject('GLOBAL_CONFIG', {})
const printCompose = inject('printCompose', {})
const props = defineProps(importedProps);
let infoThis = {};
const state = reactive({
  containerId: Math.uuid(),
  dataForm: {},
  initialValue: {},
  dict: {},
  buttons: [],
  spinning: false,
  groupTemplates: {},
  validateResult: { records: {} },
  resetFields: [],
  formState: {},
  validates: {},
  defaultValue: {},
  itemChange: {},
  requiredItems: [],
  infoId: Math.uuid(),
  dataFormRequiredStatus: {},
  loading:true,
  metaInfo:null,
})
const infoHeader = ref(null)
const infoInstance = ref(null)
const formRef = ref(null)
const {disabledContainer} = inject('modalContext',{})

infoThis.api = null;
const hotKeyId = state.containerId || Math.uuid();

const configHotKeys =async (e) => {
  let evnConfig=await _this.$envConfig;
  if (evnConfig?.enableHotKeys) {
  let pos = _this.$el.compareDocumentPosition(e.target)
  if (pos === 20) {
    let hKey = cache.getCache('hotKeyId')
    hKey !== hotKeyId || hKey ? cache.setCache('hotKeyId', hotKeyId) : null
  } else {
    cache.deleteCache('hotKeyId')
  }
  }
}

const setHotKeys = async() => {
  let evnConfig=await _this.$envConfig;
  if (evnConfig?.enableHotKeys) {
  // document.getElementById(state.containerId)?.addEventListener('click',configHotKeys)
  hotkeys('art+1,option+1', function (event, handler) {
    let hKey = cache.getCache('hotKeyId')
    if (hKey !== hotKeyId) return
    // if (handler.scope !== hotKeyId) return
    if (handler.key === 'art+1' || handler.key === 'option+1') {
      // console.log('state.dataForm:',state.dataForm);
      try {
        localStorage.setItem('help',stringify(state.dataForm));
      } catch (error) {
        localStorage.removeItem('help');
        console.log('set info help error:',error)
      }
      openConsole()
    }
    cache.deleteCache('hotKeyId')
  })
  }
}
const openConsole = () => {
  _this.$openModal(<DevelopConsole dataFormId={props.dataFormId} params={props.params} />, {
    title: <span><Icon type="API" />{getComponentLangData().developmentConsole}</span>,
    width: '61.8%',
  })
};
watch(() => props.params, (newParams, oldParams) => {
  const newSerParam = newParams && _serializeParam(newParams);
  const oldSerParam = oldParams && _serializeParam(oldParams);
  if ((newSerParam !== oldSerParam)) {
    _initialTemplate();
  }
}, { deep: true }
);
watch(() => props.dataFormId, () => {
      _initialTemplate();
    }, {deep: true}
);

onMounted(() => {
  props?.params?.id && sessionStorage.setItem('DeId', props.params.id + '/null')
  _initialTemplate();
  setHotKeys();
  // document.getElementById(state.containerId)?.addEventListener('click',configHotKeys);
  if (props.buttonFixed) {
    const id = _this.$param?.__id;
    infoThis.tab = document.getElementById(id);
    eventBus.on('WidthChange', calcInfoHeader)
  }
  // 页面打印
  if (printCompose?.addInstance) {
    printCompose.addInstance(state.infoId);
  }
});

onBeforeUnmount(() => {
  props.buttonFixed && eventBus.off('WidthChange', calcInfoHeader)
  eventBus.emit('comDataChange', {comId: state.infoId, status: false})
  // document.getElementById(state.containerId)?.removeEventListener('click',configHotKeys)
});

// onUnmounted(() => {
//   // state.initialValue = null
//   // state.formState = null
//   // hotkeys.unbind('art+1,option+1')
// })

// 表单值变化监听
const onValuesChange = (values, allValues) => {
  const properties = {
    formState: state.formState,
    formInstance: formRef.value?.formInstance.value,
    ...state,
    reading: props.reading || printCompose?.isPrint,
    groupTemplates: state.groupTemplates,
    labelWidth: typeof props.labelWidth === 'number' ? props.labelWidth + 'px' : props.labelWidth,
    params: props.params,
    dataFormId: props.dataFormId,
    tableBorder: props.tableBorder,
    valuenullholder: props.valueNullHolder,
    labelAlign: props.labelAlign,
    navigationRight: props.navigationRight,
    navigationLeft: props.navigationLeft,
    offsetTop: props.offsetTop,
    offsetLeft: props.offsetLeft,
    nodeColor: props.nodeColor,
    formItemW: props.formItemW,
    //  使用amixBuile自定义配置formItem宽度时需设置amixBuildWidth 为true 否则默认等宽
    amixBuildwidth: props.amixBuildwidth,
    groupLangData: getComponentLangData?.group,
  }
  try {
    if (checkDefaultValue(values)) {
      props.onValuesChange && props.onValuesChange(properties, values, allValues);
      // 和默认值判断是否触发页面数据修改判断
      !props.reading && eventBus.emit('comDataChange', {comId: state.infoId, status: true})
    }
    Object.keys(values).map(key => {
      state.itemChange[key] && state.itemChange[key](values[key]);
    })
  } catch (error) {
    console.log('onValuesChange error:',error)
  }

  // todo 是否要主动触发刷新? 可以根据组件类型 通过blur、change自动校验
};

// 计算头部高度
const calcInfoHeader = () => {
  if (infoHeader.value && infoInstance.value && props.buttonFixed) {
    nextTick(() => {
      const top = infoHeader.value.offsetHeight - 36;
      infoInstance.value.style.paddingTop = `${top < 0 ? 0 : infoHeader.value.offsetHeight}px`;
    });
  }
};

// 将参数对象或数组序列化为字符串
const _serializeParam = (params, field) => {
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

// 请求模版数据
const _getData = (props) => {
  if (props.data) {
    return Promise.all([
      new Promise((resolve, reject) => {
        resolve(props.data)
      })
    ])
  }
  const { dataFormId, params, compareParams } = props;
  if (params) {
    const dataArray = [
      dataForm.getDataOne(props.dataFormDataOne, dataFormId, _serializeParam(params),props.contextPath),
    ];
    if (compareParams) {
      dataArray.push(
          dataForm.getDataOne(
              props.dataFormDataOne,
              compareParams.dataFormId,
              _serializeParam(compareParams.params || {}),
              props.contextPath
          )
      );
    }
    return Promise.all(dataArray);
  }
  return Promise.all([dataForm.getDataOne(props.dataFormDataOne, dataFormId,'1=1',props.contextPath)]);
};


// 初始化模版
const _initialTemplate = (cb) => {
  const { params, compareParams } = props;
  // infoThis.form.resetFields();
  let api = useInfoApi(props, state, _this, formRef, {
  onValuesChange, calcInfoHeader, buttonPermissionType, _getData})
  infoThis.api = api;
  _getData(props)
    ?.then((result) => {
      let res = result[0];
      let dict={}
       Object.keys(res.dictMapping).map(item=>{
          dict[item] = res.dict[res.dictMapping[item]]
      })
      state.dataForm = res.meta || res;
      const body = res.body || {};
      state.dataForm.elements.map(element => {
        body[element.code] = body?.[element.code] === 0 ?
            body?.[element.code] : body?.[element.code] || element.defaultValue

      })
      state.loading = false;
      state.spinning = false;
      state.initialValue = body
      state.formState = body
      state.dict = assistTool.dictI18n( dict|| {}, getComponentLangData?.code);
      nextTick(() => {
        try{
          cb && cb();
          if (printCompose?.removeInstance) {
            printCompose.removeInstance(state.infoId);
          }
          //健壮性处理：避免打开页面后立即关闭导致的空引用报错
          formRef.value && props.formReady && props.formReady(api);
          formRef.value && props.dataReady && props.dataReady(api);
          formRef.value &&  props.didMount && props.didMount(api);
        }catch(e){
          console.error(e);
        }

      })
    })
    .catch((e) => {
      state.spinning = false;
      Modal.error({
        okText: getComponentLangData().confirmInter,
        title: getComponentLangData().getDetailDataFailed,
        content: e.message,
      });
    });
};

// 和默认值判断是否要触发onValuesChange事件
const checkDefaultValue = (values) => {
  // 如果变化的数据包含其他的字段则需要触发onChange
  const defaultValues = Object.keys(state.defaultValue);
  const valuesFields = Object.keys(values);
  return (
    valuesFields.some((v) => !defaultValues.includes(v)) ||
    valuesFields.some((v) => values[v] !== state.defaultValue[v])
  );
};

// 监听表单项的change事件，更新表单值
const handleChange = ({code, value}) => {
  if(value instanceof Event) return;
  if(state.formState[code] !== value) {
    state.formState[code] = value
    state.validateResult.records[code] = []
    onValuesChange({[code]: value}, state.formState)
  }
}


// 渲染头部操作按钮
const renderHeader = (defaultButton, buttonFixed) => {
  const Element = (
      <InfoHeader
          ref={infoHeader}
          buttonFixed={props.buttonFixed}
          buttonOffsetTop={props.buttonOffsetTop}
          onSave={() => infoThis.api.saveData()}
          buttons={state.buttons}
      >
      {{
        buttons:()=>_this.$slots.buttons && _this.$slots.buttons()
      }}
      </InfoHeader>
  );
  // if (infoThis.tab && buttonFixed) {
  //   return <Teleport to={`#${infoThis.tab.id}`}>
  //     <Element />
  //   </Teleport>
  // }
  return <Element />
};

const renderInfo = () => {
  if(state.loading){
    return <Spin>
         <div style={{width:'100%',height:'300px',background:'rgb(244, 245, 249)'}}></div>
    </Spin>
  }

    return (
      <div
        id={state.containerId}
        class={`${_prefix}-basicInfo`}
        style={{ position: "relative" }}
        ref={infoInstance}
        onClick={configHotKeys}
      >
        {renderHeader(props.defaultButton, props.buttonFixed)}
        {Object.keys(state.initialValue).length > 0 &&
        <Form
            {...props}
            {...state}
            ref={formRef}
            validates={state.validates}
            formState={state.formState}
            onChange={handleChange}
            groupTemplates={state.groupTemplates}
            disabledContainer={disabledContainer||props.disabledContainer}
        />}
      </div>
  );

};
</script>
<style lang="less">
@import url('./style/index.less');
</style>
