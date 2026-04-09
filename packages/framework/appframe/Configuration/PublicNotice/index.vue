<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>

const _this = getCurrentInstance().proxy;
const props = defineProps({
param:Object
});
const state = reactive({

});
const formReady = (volist) => {
        _this.volist = volist;
        volist.addButton([
            {
                name: langData.base.appframe.configuration.add,
                type: 'primary',
                onClick: openAnnounceSummary
            },{
                name: '发布',
                type: 'primary',
                selectBind: true,
                onClick: publish
            },{
                name: '撤销发布',
                type: 'primary',
                selectBind: true,
                onClick: unPublish
            },{
                name: langData.base.appframe.configuration.delete,
                type:'primary',
                selectBind: true,
                onClick: deleteSelectedRows
            }
        ]);
        volist.setColumnTemplate('noticeTitle', (text, record, index, element) => {
            return (
                <>{record.importance==='Y'&&<Tag color={'#f50'}>重要</Tag>}{record.topping==='Y'&&<Tag color={'orange'}>置顶</Tag>}<Button type={'link'} onClick={() => { openAnnounceInfo(record) }}>
                    {text}
                </Button></>
            )
        });
        volist.setColumnTemplate('topping',(text,record)=>{
          console.log(text,record);
          if(text==='是'){
            return <span>{text+(record.weight?'('+record.weight+')':'')}</span>
          }else{
            return <span>否</span>
          }
        })

    }

    const publish = () =>{
      updatePublishStatus(true);
    }

    const unPublish = () =>{
      updatePublishStatus(false);
    }

    const updatePublishStatus = (isPublished) => {
      const selectedRow = _this.volist.getSelectedRow();
      // selectedRows.map(v => v.status = isPublished ? 'Published' : 'UnPublished');
      if(isPublished&&selectedRow.status ==='Published'){
          _this.$Message.warn('该公告已发布！')
          return;
      }
      if(!isPublished&&selectedRow.status ==='UnPublished'){
        _this.$Message.warn('该公告未发布！')
          return;
      }
        _this.$Modal.confirm({
          title:"确认",
          content:<span>{isPublished?'是否确定将该公告发布？':'是否确定将该公告撤销发布！确定后将该公告撤销发布并更新发布状态、清空发布时间'}</span>,
          onOk:()=>{
            selectedRow.status = isPublished ? 'Published' : 'UnPublished';
            if(!isPublished){
              selectedRow.publishTime=''
            }
          // selectedRow.status = isPublished ? 'Published' : 'UnPublished';
          let successMessage = isPublished ? '发布成功' : '撤销发布成功';
          let failMessage = isPublished ? '发布出错了' : '撤销发布出错了';
          _this.volist.invoke('updatePublicNoticeStatus', selectedRow)
          .then((value) => {
            _this.$Message.success(successMessage);
            _this.volist.refresh();
          })
          .catch((error) => {
            _this.$Message.error(`${failMessage}:${error.message}`);
          });
          }
        })

    }

    const  openAnnounceInfo=(selectedRow)=>{
        _this.$flexTabs.open(selectedRow.noticeTitle, 'Configuration/PublicNotice/PublicNoticeInfo', {
            publicNoticeId: selectedRow.publicNoticeId,
            reading: selectedRow.status === 'Published',
            refresh:tableRefresh,
            preId:props.param.__id
        })
    };


    const  openAnnounceSummary=()=>{
      _this.volist.invoke('getPublicNoticeId').then((value)=>{
        _this.$flexTabs.open('新增公告', 'Configuration/PublicNotice/PublicNoticeInfo', {
          publicNoticeId: value,
          refresh: tableRefresh,
          preId:props.param.__id
        })
      });

    };

    const deleteSelectedRows = () => {
      const row = _this.volist.getSelectedRow();
      if (row?.status === 'Published') {
        _this.$Modal.confirm({
          title: '提示',
          content: '该公告已发布，不支持删除！',
          onOk: () => {

          },
          onCancel: () => {
            return;
          },
        });
      } else {
        _this.$Modal.confirm({
          title: langData.base.appframe.configuration.deleteConfirm,
          content: "是否确定删除该公告！",
          onOk: () => {
            _this.volist.deleteRow(row);
          },
          onCancel: () => {
            return;
          },
        });
      }
    };


  const tableRefresh = () => {
        _this.volist.refresh();
    };
const render=()=>{
  return (
            <DataTable
                dataFormId="configuration-PublicNoticeList"
                formReady={formReady}
                // selectionType="multiple"
            />
        );
}
</script>
<style lang='less'>

</style>
