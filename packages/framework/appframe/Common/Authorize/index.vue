<template>
    <component :is="renderAuthorize"/>
</template>
<script setup lang='jsx'>
import {  DataTable, Modal } from '@amix/components';
import AuthorizeInfo from "./AuthorizeInfo.vue";
import {message} from "ant-design-vue";
const { proxy } = getCurrentInstance();
const _this = proxy;
const formReady = (volist) => {
        _this.volist = volist;
        _this.volist.addButton([ {
            name: "添加授权",
            type: 'primary',
            icon:'Icon-Btn-Add-2',
            onClick: addAuthorize,
        }
        ,{
            name: "取消授权",
            type: 'primary',
            onClick: setAuthorizeStatus,
        },{
            name: "修改授权",
            type: 'primary',
            onClick: detailAuthorize,
          }
        ]);

        // _this.volist.setColumnTemplate('settingId', (text, record, i) => {
        //     return (
        //         <a onClick={() => detailAuthorize(record)}>{text}</a>
        //     )
        // });
    };

const addAuthorize = () => {
  let rows = _this.volist.getSelectedRows();
  if (rows.length <= 0) {
    message.error("请至少选择一条数据");
    return;
  }
  // let filter = rows.filter(item=>item.settingId!=null);
  // if (filter.length > 0) {
  //   message.error("已存在授权，无法添加");
  //   return;
  // }
  openAuthorizeModal(null, "委托授权", false,rows);
};

const detailAuthorize = () => {
  let readOnly = false;
  let rows = _this.volist.getSelectedRows();
  if (rows.length > 1) {
    message.error("请选择一条数据");
    return;
  }
  let filter = rows.filter(item=>item.settingId==null);
  if (rows.length==0 || filter.length > 0) {
    message.error("请选择已授权的流程！");
    return;
  }
  openAuthorizeModal(rows[0].settingId, "委托授权", readOnly,rows);
};

    const openAuthorizeModal = (settingId, title, readOnly,rows) =>{
        _this.$openModal(<AuthorizeInfo/>,{
            title: title,
            width: '60%',
            defaultButton: true,
            settingId: settingId,
            readOnly: readOnly,
            rows:rows,
            onOk: (modal, compnent, btn) => {
                compnent.AuthorizeInfoSave((err, value) => {
                    if (!err) {
                        modal.close();
                        tableRefresh && tableRefresh();
                    } else {
                        btn.setDisabled(false);
                    }
                });
            }
        });
    };

    const openAuthorizeInfoModal = (settingId, title, readOnly) =>{
        _this.$openModal(<AuthorizeInfo/>,{
            title: title,
            width: '60%',
            defaultButton: true,
            settingId: settingId,
            readOnly: readOnly,
            onOk: (modal, compnent, btn) => {
                modal.close();
                tableRefresh && tableRefresh();
                btn.setDisabled(false);
            }
            });
    };


const setAuthorizeStatus = () => {
  const param = _this.volist.getAllSelectedRows();
  let filter = param.filter(item => item.settingId != null);
  if ( filter.length == 0) {
    message.error("请至少选择一条已授权的流程！");
    return;
  }
  _this.$Modal.confirm({
    title: '取消授权',
    content: `是否确定取消流程授权`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      const rows = {
        rows: param
      }
      _this.volist.invoke('setAuthorizeStatus', rows)
          .then((value) => {
            tableRefresh && tableRefresh();
          })
          .catch((error) => {
            Modal.info({
              content: error.message,
            });
          });
    }
  });

};

    const setAuthorize = (row) => {
        if (row.length === 0) {
            return true;
        }
        return (row[0].effectStatus === 'INVALID');
    };

    const tableRefresh = () => {
        _this.volist.refresh();
    };
    const renderAuthorize = () => {
         return (
            <DataTable
                dataFormId="system-AuthorizeList"
                formReady={formReady}
                selectionType="multiple"
                contextPath="workflow"
                pageSize={300}
            />
        );
    }
</script>
