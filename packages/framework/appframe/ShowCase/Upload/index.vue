<!--
 * @Author: xhan4
 * @Date: 2022-04-07 10:58:11
 * @LastEditTime: 2022-05-18 10:57:42
 * @LastEditors: xhan4
 * @Description: upload
-->
<template>
  <component :is="_renderUpload"/>
</template>
<script lang="jsx" setup>
// import {FileTree} from "@amix/components"

const props = defineProps({})
const attrs = useAttrs()
const _renderUpload = () => {
  return (
      <div>
        {/* <FileTree
            {...props}
            {...attrs}
            editMode={true}
            fileTreeId={'FILEMANAGE'}
            // fileTreeId={"DOCMANAGE"}
            type={'folder'}
            objectType={'CUSTOMER'}
            groupCpde={'CUSTOMER'}
            newCatalogName={'newCatalogueName'}
            catalogId={'catalogId'} // 文件id
            targetCatalogId={'targetCatalogId'} // 目标文件id
            getDataUrl={'/demoCatalogue/getCatalogList'} // 获取数据接口
            // getDataUrl={'/demoCatalogue/getDirectoryList'}  // 获取数据接口（目录列表）
            addCatalogUrl={'/demoCatalogue/addCatalogAfter'} // 添加同级文件接口
            addSubCatalogUrl={'/demoCatalogue/addSubCatalog'} // 添加子文件接口
            updateCatalogUrl={'/demoCatalogue/updateCatalogue'} // 更新文件接口
            deleteCatalogUrl={'/demoCatalogue/deleteCatalog'} // 删除文件接口
            moveSubCatalog={'/demoCatalogue/moveSubCatalog'} // 拖拽到子文件接口
            moveCatalogBefore={'/demoCatalogue/moveCatalogBefore'} // 拖拽到目标文件前面
            moveCatalogAfter={'/demoCatalogue/moveCatalogAfter'} // 拖拽到目标文件后面
            uploadUrl={'/demoCatalogue/uploadCatalogueAnnex'} // 上传文件接口
            getAnnexListByCatalogIdUrl={'/demoAnnex/getAnnexListByCatalogId'} // 获取文件夹下附件接口
            deleteAnnexUrl={'/demoAnnex/deleteAnnex'} // 删除附件接口
            batchDownloadUrl={'/demoCatalogue/batchDownload'} // 批量下载文件
        /> */}
      </div>
  )
}
</script>
<style lang="less">

</style>
