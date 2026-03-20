interface FileSystemFileHandle {
  createWritable(): Promise<FileSystemWritableFileStream>
  getFile(): Promise<File>
  readonly name: string
}

interface FileSystemWritableFileStream extends WritableStream {
  close(): Promise<void>
  write(data: string | ArrayBuffer | Blob): Promise<void>
}

interface FilePickerOptions {
  types?: Array<{
    accept: Record<string, string[]>
    description?: string
  }>
}

interface SaveFilePickerOptions extends FilePickerOptions {
  suggestedName?: string
}

interface Window {
  showOpenFilePicker(options?: FilePickerOptions): Promise<FileSystemFileHandle[]>
  showSaveFilePicker(options?: SaveFilePickerOptions): Promise<FileSystemFileHandle>
}
