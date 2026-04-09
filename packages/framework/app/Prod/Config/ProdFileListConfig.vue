<template>
  <component :is='_renderProdFileListConfig'></component>
</template>

<script lang="jsx" setup>
import { CheckBox, Fieldset, DataTable, Button, Select } from '@amix/components';
import { onMounted, reactive } from 'vue';

import FileListRuleAdd from './FileListRuleAdd.vue';
import FileListRuleUpdate from './FileListRuleUpdate.vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  id: String,
  // classification: String,
  groupCode: String,
  doclistCode: String,
  ruleType: String,
  readOnly:Boolean
})

const state = reactive({
  productId: '',
  // classification: '',
  groupCode: '',
  doclistCode: '',
  ruleType: ''
})
const moveRow = (row, index) => {
  // 可向上移动标识
  let upFlag = true;
  // 可向下移动标识
  let downFlag = true;
  const dataSource = _this.prodFileConfigList.getData();
  for (let i = 0; i < dataSource.length; i++) {
    if (dataSource[i].id === row.id) {
      if (i === 0 ) {
        upFlag = false;
      } else {
        if (index === 'up') {
          _this.prodFileConfigList.setCellData(row.__key, "orderNo", Number(dataSource[i].orderNo) - 1);
          _this.prodFileConfigList.setCellData(dataSource[i - 1].__key, "orderNo", Number(dataSource[i - 1].orderNo) + 1);
        }
      }
      if (i === dataSource.length - 1) {
        downFlag = false;
      } else {
        if (index === 'down') {
          _this.prodFileConfigList.setCellData(row.__key, "orderNo", Number(dataSource[i].orderNo) + 1);
          _this.prodFileConfigList.setCellData(dataSource[i + 1].__key, "orderNo", Number(dataSource[i + 1].orderNo) - 1);
        }
      }
      break;
    }
  }
  if ((index === 'up' && !upFlag) || (index === 'down' && !downFlag)) {
    return;
  }
  _this.prodFileConfigList.moveRow(row.__key, index);
}
const prodFileConfigFormReady = (prodFileConfigList) => {
  _this.prodFileConfigList = prodFileConfigList
  _this.prodFileConfigList.addButton([
    {
      name: '选择文件大类',
      onClick: pickFileMajarCategory,
      type:'primary',
      disabled:props.readOnly
    }, {
      name: '选择文件',
      onClick: addFile,
      type:'primary',
      disabled:props.readOnly
    }, {
      name: '保存',
      onClick: save,
      type:'primary',
      disabled:props.readOnly
    }, {
      name: '删除',
      type:'primary',
      selectBind: true,
      onClick: deleteProdFileConfig,
      disabled:props.readOnly
    }
  ])
  if(!props.readOnly){
    _this.prodFileConfigList.setColumnTemplate('operation', (text, row, i) => {
            return <div>
              
              <Button
                tableBtn
                type='primary'
                icon={'gy-pull-up'}
                onClick={() => moveRow(row, 'up')}
              />
              <Button
                tableBtn
                type='primary'
                icon={'gy-drop-down'}
                onClick={() => moveRow(row, 'down')}
              />
            </div>;
        });
    let isMustDict = _this.prodFileConfigList.getColumnDict('isMust')
   let dict  = isMustDict.filter(i=>i.code!=='OneOfMulti')

    _this.prodFileConfigList.setColumnTemplate('isMust', (text, row, i) => {
      if(row.isMust==="OneOfMulti"){
        return (
            <Select value={text}options={isMustDict}readOnly={true}></Select>
        );
      }else{
        return  (
          <div class={'ro-table-editableCell'} onClick={e=>e.stopPropagation()}>
            <div class={`ro-data-table-td-required ro-data-table-td-com`}>
            <Select value={text}options={dict} onChange={(text)=>row.isMust=text}></Select>
            </div></div>
        );
        
      }
        
    });    
  }

}

const prodFileRuleConfigFormReady = (prodFileConfigList) => {
  _this.prodFileRuleConfigList = prodFileConfigList
  _this.prodFileRuleConfigList.addButton([
    {
      name: '新增',
      type:'primary',
      onClick: addFileRule,
      disabled:props.readOnly
    }, {
      name: '修改',
      type:'primary',
      selectBind: true,
      onClick: editFileRule,
      disabled:props.readOnly
    }, {
      name: '删除',
      type:'primary',
      selectBind: true,
      onClick: deleteFileRule,
      disabled:props.readOnly
    }
  ])
}
// 选择文件大类
const pickFileMajarCategory = () => {
  const modalDataReady = (modalVolist) => {
    _this.modalVolist = modalVolist;
  }
  _this.$openModal(
    <DataTable
      selectionType="multiple"
      params={{ productId: props.id }}
      dataReady={modalDataReady}
      contextPath={'config'}
      dataFormId="common-FileMajorCategoryList"
    />, {
    title: '请选择文件大类',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      const selectedRows = _this.modalVolist.getAllSelectedRows().length
        if (selectedRows<1) {
          _this.$Message.warn('请至少选择一条！'
        );
        return;
      }
      let data = _this.modalVolist.getAllSelectedRows().map(item => {
        return {
          //...item,
          productId: props.id,
          doclistCode:item.doclistCode,
          doclistName:item.doclistName,
          // classification:item.classification,
          // classificationName:item.name,
          groupCode:item.groupCode,
          groupName:item.groupName,
          enabled:item.enabled,
           // 按文件大类添加
          addType:'BY_CATEGORY'
        }
      });
      _this.prodFileConfigList.saveData(data).then(res => {
        modal.close();
        tableRefresh();
      }).catch(e=>{
        modal.close();
        // _this.$Message.success(e.message||'保存失败')
      });
    },
    onCancel(a, b) {
    }
  });
}

const tableRefresh = () => {
  _this.modalVolist.refresh()
  _this.prodFileConfigList.refresh()
  _this.prodFileRuleConfigList.refresh()
}
// 选择文件
const addFile = () => {
  const modalDataReady = (modalVolist) => {
    _this.modalVolist = modalVolist;
  }
  _this.$openModal(
    <DataTable
      selectionType="multiple"
      params={{ productId: props.id }}
      dataReady={modalDataReady}
      majorKey={'uniqueCode'}
      contextPath={'config'}
      dataFormId="common-FileSelectList"
    />, {
    title: '请选择文件',
    defaultButton: true,
    width:1200,
    onOk: (modal, component, btn) => {
        const selectedRows = _this.modalVolist.getAllSelectedRows().length
          if (selectedRows<1) {
            _this.$Message.warn('请至少选择一条！'
          );
          return;
        }
        let data = _this.modalVolist.getAllSelectedRows().map(item => {
        return {
          //...item,
          productId: props.id,
          doclistCode:item.doclistCode,
          doclistName:item.doclistName,
          // classification:item.classification,
          // classificationName:item.name,
          groupCode:item.groupCode,
          groupName:item.groupName,
          itemCode:item.itemCode,
          itemName:item.itemName,
          enabled:item.enabled,
          // 按文件添加
          addType:'BY_FILE'
        }
      });
      //debugger
      _this.prodFileConfigList.saveData(data).then(res => {
        modal.close();
        tableRefresh();
      });
    },
    onCancel(a, b) {
    }
  });
}
// 暂存
const tempSave = () => {
  const selectedRows = _this.prodFileConfigList.getData()
  _this.prodFileConfigList.saveData(selectedRows);
}
// 保存
const save = () => {
  return new Promise((resolve,reject)=>{
    const selectedRows = _this.prodFileConfigList.getData()
    _this.prodFileConfigList.saveData(selectedRows).then(r=>{
    resolve()
    }).catch(e=>{
      reject(e)
      _this.$Message.error(e.message||'资料清单配置信息录入不完整!');
    });
  })
}
// 删除资料清单配置
const deleteProdFileConfig = () => {
  const selectedRows = _this.prodFileConfigList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '您确定删除这些资料清单配置吗？删除后数据不可恢复！',
    onOk: () => {
      _this.prodFileConfigList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}
// 新增资料清单-规则设置
const addFileRule = () => {
_this.$openModal(<FileListRuleAdd
 productId={props.id}
/>,{
    title: '新增规则设置',
    defaultButton: true,
    width:'1200px',
    onOk: (modal, component, btn) => {
      component.save().then(res=>{
        _this.prodFileRuleConfigList.refresh()
        _this.prodFileConfigList.refresh()
        _this.$Message.success('保存成功')
        modal.close()
      }).catch(e=>{
        _this.$Message.success(e.message||'保存失败')

      })
    },
    onCancel(a, b) {
    }
  })
}
// 编辑资料清单-规则设置
const editFileRule = () => {
  let selectRow =  _this.prodFileRuleConfigList.getSelectedRows()[0]
  _this.$openModal(<FileListRuleUpdate
  ruleType={selectRow.ruleType}
  // classification={selectRow.classification}
  groupCode={selectRow.groupCode}
  doclistCode={selectRow.doclistCode}
  productId={props.id}
/>,{
    title: '修改规则设置',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.save().then(res=>{
        _this.prodFileRuleConfigList.refresh()
        _this.prodFileConfigList.refresh()
        _this.$Message.success('保存成功')
        modal.close()
      }).catch(e=>{
        _this.$Message.success(e.message||'保存失败')

      })
    },
    onCancel(a, b) {
    }
  })
}
// 删除资料清单-规则设置
const deleteFileRule = () => {
  const selectedRows = _this.prodFileRuleConfigList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '您确定删除这些资料规则设置吗？删除后数据不可恢复！',
    onOk: () => {
      _this.prodFileRuleConfigList.deleteRows(selectedRows)
      _this.prodFileRuleConfigList.refresh()
      _this.prodFileConfigList.refresh()
    },
    onCancel() {
    }
  })
}
const _renderProdFileListConfig = () => {
  return (
    <Fieldset legend="资料清单" tips='配置客户授信阶段、项目审批授信阶段需要提供的文件；选择分组及分组下的文件，并可在已选的文件中设置其他特殊校验规则'>
      <Fieldset legend="资料清单配置">
        <DataTable
          noCard
          formReady={prodFileConfigFormReady}
          selectionType="multiple"
          dataFormId="product-ProdFileConfig"
          editMode={!props.readOnly}
          params={{ productId: props.id }}
          contextPath={'Prod'}
          savePage={true}
        />
      </Fieldset>
      <Fieldset legend="资料清单-规则设置">
        <DataTable
          noCard
          formReady={prodFileRuleConfigFormReady}
          dataFormId="product-ProdFileRuleConfig"
          params={{ productId: props.id }}
          contextPath={'Prod'}
        />
      </Fieldset>

    </Fieldset>
  )
}
// 暴露方法供父组件调用
defineExpose({
   tempSave,
   save
})

</script>
<style lang='less'></style>

