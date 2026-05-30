<template>
  <section>
    <div class="page-header">
      <div>
        <h1 class="page-title">设置</h1>
        <p class="page-subtitle">管理 Python 命令、输出目录和默认运行偏好。</p>
      </div>
    </div>
    <el-card shadow="never">
      <el-form label-position="top">
        <el-form-item label="Python 命令">
          <el-input model-value="python3" disabled />
        </el-form-item>
        <el-form-item label="任务输出目录">
          <el-input model-value="Electron userData/jobs" disabled />
        </el-form-item>
      </el-form>
    </el-card>
  </section>
</template>
