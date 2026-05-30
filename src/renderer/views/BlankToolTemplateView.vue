<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">空白工具模板</h1>
        <p class="page-subtitle">复制这个页面和 Python 模板，接入新的脚本工具。</p>
      </div>
    </div>
    <el-card shadow="never">
      <el-steps :active="1" finish-status="success" direction="vertical">
        <el-step title="复制工具页面" description="从这个 Vue 页面复制出新的定制页面。" />
        <el-step title="复制 Python 模板" description="保留 --params 和 --job-dir 参数。" />
        <el-step title="注册工具" description="在 default-tools 中添加工具定义。" />
      </el-steps>
    </el-card>
  </section>
</template>
