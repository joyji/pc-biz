<template>
    <component :is="render" />
  </template>
  
  <script lang="jsx" setup>
  
  import CommonDocListItemList from '../../../Common/DocList/Operate/CommonDocListItemList.vue';
  import { onMounted, reactive } from 'vue';
  
  let _this  = getCurrentInstance().proxy;
  
  
  const state = reactive({
    objectType: 'TEST_TYPE_20250123',
    objectId: '0002',
    objectGroup: '',
    flag: false
  })
  
  onMounted(() => {
    // _this.$rest.get()
    //   .then(data=>{
    //     取值逻辑
    const object1 = { objectType: "TEST_OBJECT_TYPE", objectId: "0001" }
    const object2 = { objectType: "TEST_OBJECT_TYPE", objectId: "0002" }
    const object3 = { objectType: "TEST_OBJECT_TYPE", objectId: "0003" }
    state.objectGroup = [object1, object2, object3];
    state.flag = true;
    //   })
    //   .catch(err=>{
    //     console.log(err);
    //   })
  
  })
  
  const render = () => {
    return (
      <div>
        {state.flag &&
          <CommonDocListItemList
            objectId={state.objectId}//附件一览objectId
            objectType={state.objectType}//附件一览objectType
            objectGroup={state.objectGroup}//历史附件的ObjectType，ObjectId数组
          />
        }
      </div>
    )
  }
  
  </script>
  <style lang="less"></style>