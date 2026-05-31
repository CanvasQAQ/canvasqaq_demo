export function shouldQuitOnWindowAllClosed(platform: NodeJS.Platform, isPackaged: boolean): boolean {
  if (platform !== 'darwin') {
    return true
  }

  return !isPackaged
}
