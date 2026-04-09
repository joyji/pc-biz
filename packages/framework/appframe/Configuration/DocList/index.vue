<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import DocListInfo from "./DocListInfo";
import DocListItemList from "./DocListItemList";
import EditableParamItemTree from '../../Common/EditableParamItemTree';
import {getParamItemsTree} from '@/lib/base';

import { Divider, Row } from "ant-design-vue";
import { Button, Icon } from "@amix/components"; 
import {utils} from '@amix/tools'

const { fmtTreeData } = utils
let _this  = getCurrentInstance().proxy

const doclistId = ref(null);
const classification = ref('_ALL_');
const rightColDisplayType = ref('none');
const dataSource = ref([]);
const doclistCode = ref('');
const showLine=ref(true);

onMounted(() => {
  reloadTree();
});

const reloadTree = () => {
  _this.$openLoading();
  getParamItemsTree('DocListClassificationTree').then((data) => { 
    dataSource.value = fmtTreeData(data)          
    _this.$closeLoading();
  });
};

const formReady = (voList) => {
  _this.voList = voList;
  // if(_this.$cache.getUser().code==='zhaolong'){
    _this.voList.addButton([{
    name: '新增',
    icon: 'Icon-Btn-Add-2',
    type: 'primary',
    onClick: openDocListInfo
  }, {
    name: '删除',
    danger: true,
    selectBind: true,
    onClick: deleteDocList
  }])
  // }
  _this.voList.addButton([{
    name: '查看文件大类',
    selectBind: true,
    onClick: viewDocListGroup
  }]);
  // if(_this.$cache.getUser().code==='zhaolong'){
    _this.voList.setColumnTemplate('doclistName', (text, record, i) => {
    return (
        <a onClick={() => editDocListInfo(record)}>{text}</a>
    )
  });
  // }

};

const dataReady = (voList) => {
  _this.voList = voList;
};

const treeOnSelect = (selectedKeys, info) => {
  if (!selectedKeys[0]) {
    classification.value = '_ALL_';
  } else {
    classification.value = selectedKeys[0];
    rightColDisplayType.value = 'none';
  }
};

const selectRow = (key, rows) => {
  if (rows.length > 0) {
    rightColDisplayType.value = '';
    doclistCode.value = rows[0].doclistCode;
  } else {
    rightColDisplayType.value = 'none';
  }
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const openDocListInfo = () => {
  openInfoModal(null, '新增环节');
};

const editDocListInfo = (record) => {
  const doclistCode = record.doclistCode;
  openInfoModal(doclistCode, '编辑环节');
};

const openInfoModal = (doclistCode, title) => {
  _this.$openModal(<DocListInfo />, {
    title,
    doclistCode,
    edit: doclistCode === null,
    width: '40%',
    classification: classification.value === '_ALL_' ? null : classification.value,
    refresh: tableRefresh,
    defaultButton:true,
    onOk: (a, b) => {
      b.doctTypeSave((err, value) => {
        if (!err) {
          a.close();
        }
      });
    },
    onCancel: (a, b) => {
    }
  });
};

const deleteDocList = () => {
  const selectedRows = _this.voList.getSelectedRows();
  const doclistName = selectedRows[0].doclistName;

  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: langData.base.appframe.configuration.areYouSureToDelete.replace('{name}', doclistName),
    onOk: () => {
      _this.voList.deleteRows(selectedRows);
    },
    onCancel: () => {
    },
  });
};

const viewDocListGroup = () => {
  const selectedRows = _this.voList.getSelectedRows();
  const doclistName = selectedRows[0].doclistName;
  const doclistCode = selectedRows[0].doclistCode;
  _this.$flexTabs.open(
      `${doclistName}-${langData.base.appframe.configuration.groupInformation}`,
      'Configuration/DocList/DocListGroupList',
      {
        doclistCode
      }
  );
};

const render = () => {
  return (
      <div>
        <Row gutter={12}>
          <Col span={5} style={{padding:'20px 16px 20px 6px',background:'#fff'}}>
            <EditableParamItemTree style={{position:'absolute',zIndex:2,right:'20px',top:'18px'}}
                title={langData.base.appframe.configuration.documentClassificationTreeGraphManagement}              
                paramCode={'DocListClassificationTree'}
                reloadTree={reloadTree}
            >
            {{
              button:()=><span style={{display:'flex',alignItems:'center',background:'#F4F5F9',border: '1px solid #EDEDED',
                                        borderRadius: '2px',padding:'4px 10px',fontSize:'12px'}}>
                            <Icon type='Icon-Table-Process2-Nomal' style={{color:'#0F56D5',fontSize:'16px'}}></Icon>编辑数图
                          </span>
            }}            
            </EditableParamItemTree>
            <div>
              <Tree                 
                  showLine={showLine.value}
                  defaultExpandAll={true}
                  selectedKeys={[]}
                  onSelect={treeOnSelect}
                  treeData={dataSource.value}
                  fieldNames={{children:'children',title:'name',key:'code'}}                 
              />
            </div>
          </Col>

          <Col span={19}>
            <DataTable
                dataFormId="configuration-DocList"
                params={{classification: classification.value}}
                formReady={formReady}
                dataReady={dataReady}
                onSelectRow={selectRow}
            />
            <Divider />
            {rightColDisplayType.value === 'none' ? null :
                <DocListItemList
                    {..._this.$props}
                    doclistCode={doclistCode.value}
                    flexTabs={_this.$flexTabs}
                />
              }
          </Col>
        </Row>
      </div>
  )
}
</script>

<style lang="less">
.ant-tree{
  font-size: 13px !important;
  color: rgba(0,0,0,0.90);
  letter-spacing: 0;
  line-height: 22px;
  font-weight: 400;
}
</style>
