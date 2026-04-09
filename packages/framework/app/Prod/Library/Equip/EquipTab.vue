<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import { Message, Button, Tabs } from "@amix/components";
import EquipInfo from "./EquipInfo.vue";

let _this  = getCurrentInstance().proxy;
const props = defineProps(["equipList", "operationType",'modifyFlag', "tabType", "readOnly",'param','refreshTable']);
const state = reactive({
  tabOptions: [],
  equipList : props.equipList,
  activeKey: "1"
});
console.log(props.equipList);
_this.newTabIndex = 1;

onMounted(() => {
  if(props.operationType==='Add'){
    //初始化tab
    if(props.equipList.length===0){
      addTab()
    }else{
      initTab();
    }
  }else{
    initTab()
  }
});

const setTabRef = (tab, el) => {
  tab.ref = el;
};
const initTab = () =>{
  let options = props.equipList.map((item,index)=>{
    let newTab = {
      tab: `设备-${index+1}`,
      key: index+1,
      content: () => <EquipInfo {...item} ref={(el) => setTabRef(newTab, el)} />
    };
    return newTab;
  })
  console.log(options);
  state.tabOptions = options;
  state.activeKey = 1
}
const addTab = (values) => {
  
  if(!values||(typeof values.equipId ==='string')){
    _this.$rest.get(`/equip/addEquipInfo`,{ addTab: 'Y' }).then(data=>{
      const nextTab = state.tabOptions.length+1;
      const newTab = {
        tab: `设备-${nextTab}`,
        key: nextTab,
      };
      values = values || { operationType: "Add", equipId: "-1", readOnly: false };
      newTab.content = () => <EquipInfo equipId={data.equipId} equipRecordId={data.equipRecordId} operationType={"Add"} ref={(el) => setTabRef(newTab, el)} />;
      state.equipList.push({equipId : data.equipId,equipRecordId : data.equipRecordId,operationType : "Add"});
      state.tabOptions.push(newTab);
      state.activeKey = nextTab;
      _this.$flexTabs.replace({
        url:props.param.__pathname,
        __id:props.param.__id,
        __name:props.param.__name,
        param:{
          equipList:state.equipList,
          modifyFlag:'0',
          tabType: "editable-card",
        },
      })
    })
  }
  else if (values.equipId instanceof Array ){
    if(values.equipId.length===0){
      const nextTab = state.tabOptions.length+1;
      const newTab = {
        tab: `设备-${nextTab}`,
        key: nextTab,
      };
      values =  { operationType: "Add", equipId: "-1", readOnly: false };
      newTab.content = () => <EquipInfo {...values} ref={(el) => setTabRef(newTab, el)} />;
      state.tabOptions.push(newTab);
      state.activeKey = nextTab;
      return
    }
    let tabOptions = []
    values.equipId.forEach((item,index)=>{
      const newTab = {
        tab: `设备-${item}`,
        key: item,
      };
      newTab.content = () => <EquipInfo equipId={item} operationType={props.operationType} modifyFlag={props.modifyFlag} ref={(el) => setTabRef(newTab, el)} />;
        tabOptions.push(newTab);
    })
    state.tabOptions = tabOptions
    state.activeKey = state.tabOptions[0].key;

  }

};
const onEditTab = (targetKey, action) => {
  if (action === "add") {
    addTab();
    return;
  }
  if (action === "remove") {
    let lastIndex;
    state.tabOptions.forEach((tab, i) => {
      if (tab.key === targetKey) {
        lastIndex = i - 1;
      }
    });
    const targetTab = state.tabOptions.filter((tab) => tab.key === targetKey)[0];
    targetTab.ref.deleteData().then((data) => {
      const tabs = state.tabOptions.filter((tab) => tab.key !== targetKey);
      if (tabs.length && state.activeKey === targetKey) {
        if (lastIndex >= 0) {
          state.activeKey = tabs[lastIndex].key;
        } else {
          state.activeKey = tabs[0].key;
        }
      }
      state.tabOptions = tabs;
      const equipId = targetTab.ref.getValue("equipId")
      state.equipList = state.equipList.filter((item) => item.equipId !== equipId);
      _this.$flexTabs.replace({
        url:props.param.__pathname,
        __id:props.param.__id,
        __name:props.param.__name,
        param:{
          equipList:state.equipList,
          modifyFlag:'0',
          tabType: "editable-card",
        },
      })
      // _this.$flexTabs.refresh(props.param.__id,{equipList:state.equipList,modifyFlag:'0'})
    });
  }
};
const saveData = (flag=true) => {
  let msg = judgeRegCodeRepeat();
  if (msg.length > 0) {
    Message.error(msg);
    return ;
  }
  msg = judgeManufacturerCodeRepeat();
  if (msg.length > 0) {
    Message.error(msg);
    return ;
  }
  return new Promise((resolve) => {
    Promise.all(state.tabOptions.map((tab) => tab?.ref?.saveInfo()))
    .then(async(res) =>{
      if (props.operationType === 'Register'){
        _this.$flexTabs.close(props.param.__id)
      }
      if(flag){
        await _this.$flexTabs.replace({
          url:props.param.__pathname,
          __id:props.param.__id,
          __name:props.param.__name,
          param:{
            equipList:res,
            operationType:props.operationType,
            modifyFlag:'0',
            tabType: "editable-card",
          },
        })
        _this.$flexTabs.refresh(props.param.__id,{equipList:res,modifyFlag:'0'})
      }
      props.refreshTable&&props.refreshTable()
      Message.success("保存成功");
      resolve(res.map(item=>item.equipId))
        })
    .catch((err) =>{ Message.error(err.message||"保存失败");resolve(false)});
  });
};

const saveDataWithoutValidate = () => {
  return new Promise((resolve) => {
    // state.tabOptions.map((tab) => tab?.ref?.saveDataWithoutValidate());
    Promise.all(state.tabOptions.map((tab) => tab?.ref?.saveDataWithoutValidate()))
    .then(async(res) =>{
     await _this.$flexTabs.replace({
    url:props.param.__pathname,
    __id:props.param.__id,
    __name:props.param.__name,
    param:{
      equipList:res,
      operationType: props.operationType,
      modifyFlag:'0',
      tabType: "editable-card",
    },

  })
  _this.$flexTabs.refresh(props.param.__id,{equipList:res,modifyFlag:'0'})
  props.refreshTable&&props.refreshTable()

      Message.success("暂存成功");
      resolve(true)
        })
    .catch((err) =>{ Message.error("暂存失败");resolve(false)});
  });
};

const judgeRegCodeRepeat = () => {
  const allEquipInfo = state.tabOptions.map(tab=>tab?.ref?.getData()).filter(item => item.classifyLevelOne === '100000' && (item.medEquipType === 'TwoCategory' || item.medEquipType === 'ThreeCategory'));
  const regCodeSameGroups = allEquipInfo.reduce((groups, item) => {
    const key = `${item.medDeviceRegCode}-${item.equipModel}`;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
    return groups;
  }, {});
  const regCodeSameKeys = Object.keys(regCodeSameGroups);
  if (regCodeSameKeys.length > 0) {
    for (const regCodeSameKey of regCodeSameKeys) {
      const regCodeSames = regCodeSameGroups[regCodeSameKey];
      if(regCodeSames.length > 1){
        const equipNames = regCodeSames.map(item => item.equipName).join(',');
        return '【'+ equipNames +'】医疗设备分类为二类、三类时，医疗器械注册证号+型号须唯一';
      }
    }
  }
  return '';
};

const judgeManufacturerCodeRepeat = () => {
  const allEquipInfo = state.tabOptions.map(tab=>tab?.ref?.getData()).filter(item => (item.classifyLevelOne === '100000' && (item.medEquipType === 'OneCategory' || item.medEquipType === 'Other')) || item.classifyLevelOne === '200000');
  const regCodeSameGroups = allEquipInfo.reduce((groups, item) => {
    const key = `${item.medDeviceRegCode}-${item.equipModel}`;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
    return groups;
  }, {});
  const regCodeSameKeys = Object.keys(regCodeSameGroups);
  if (regCodeSameKeys.length > 0) {
    for (const regCodeSameKey of regCodeSameKeys) {
      const regCodeSames = regCodeSameGroups[regCodeSameKey];
      if(regCodeSames.length > 1){
        const equipNames = regCodeSames.map(item => item.equipName).join(',');
        return '【'+ equipNames +'】医疗设备分类为一类、其他时，生产商+型号须唯一';
      }
    }
  }
  return '';
};

const applyProcess = () => {
  // 测试环境可以先调用 saveDataWithoutValidate 方法
  _this.$openLoading();
  saveData(false)
    .then(async (res) => {
        if (res.length) {
          await state.tabOptions[0].ref.applyStartProgress(res,props.param.__id);
          _this.$closeLoading();
        } else {
          _this.$closeLoading();
        }
    })
    .catch((err) => {
      Message.error("数据保存不成功, 请填写完成后再进行设备入库申请");
      _this.$closeLoading();
    });
};

const render = () => {
  return (
    <div>
          <TopFixed 
          button={props.operationType !== 'Register' && props.operationType !== 'Storage' ?<>
          <Button type='success' onClick={saveDataWithoutValidate}>暂存</Button>
          <Button type='success' style={{ marginLeft: '10px' }} onClick={saveData}>保存</Button>
          <Button type='primary' style={{ marginLeft: '10px' }} onClick={applyProcess}>入库申请</Button>
          </>:<>
            <Button type='primary' style={{ marginLeft: '10px' }} disabled={props.readOnly || props.operationType === 'Storage'} onClick={saveData}>保存</Button>
          </>}>
          <Tabs
                options={state.tabOptions.map((item,index)=>{
                  return {...item,tab:`设备-${index+1}`}
                })}
                type={props.tabType}
                forceRender
                onEdit={onEditTab}
                activeKey={state.activeKey}
            />

      </TopFixed>
    </div>
  );
};
</script>

<style lang="less"></style>
