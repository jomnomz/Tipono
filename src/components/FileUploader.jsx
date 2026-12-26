import { useDropzone } from "react-dropzone";
import { UploadCloud, X} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {MAX_VALUES} from "../../server/constants.js"

export default function FileUploader({
  prevFiles, //renamed from value
  onChange, 
  accept,
  maxSize = MAX_VALUES.MAX_FILE_SIZE_MB * 1024 * 1024,
  fileLimitInput = MAX_VALUES.MAX_FILES,
  className,
}) {
  const{ getRootProps, getInputProps, isDragActive, fileRejections } = 
  useDropzone({
    accept, 
    maxSize,
    multiple: true,
    maxFiles: Math.max(fileLimitInput - prevFiles.length, 0),
    disabled: prevFiles.length >= fileLimitInput,
    onDrop: (acceptedFiles) => { //renamed from accepted

      const isDuplicateFile = (acceptedFile) => //renamed from file
        prevFiles.some(
          (prevFile) =>   
            prevFile.name === acceptedFile.name &&
            prevFile.size === acceptedFile.size &&
            prevFile.lastModified === acceptedFile.lastModified 
         );

        const newUniqueFiles = acceptedFiles.filter((acceptedFile) => !isDuplicateFile(acceptedFile))


      onChange([...prevFiles, ...newUniqueFiles].slice(0, fileLimitInput));
    }
  })

  const removeFile = (fileIndex) => 
    onChange(prevFiles.filter((prevFile,prevFileIndex) => prevFileIndex !== fileIndex))

  return (
    <>
      <div className=" w-sm ">
          <div {...getRootProps()} 
                className ={cn("w-sm py-4 bg-gray-200 text-center rounded border", isDragActive && "bg-gray-400")}
          >
              <input {...getInputProps()}/>  
              <UploadCloud className="w-sm h-10 mb-2"></UploadCloud>
              <p> {isDragActive? "Drop it here" : "Drag and Drop files or click to browse"} </p>
              <p>Max {Math.round(maxSize / 1024 /1024)} MB each, up to {fileLimitInput} files</p>
          </div>

          {fileRejections.map(({file, errors}, filendex) => (
            <p key={`${file.name}-${filendex}`}>
              {file.name} :  {errors[0].message}
            </p>
          ))}

          {prevFiles.length > 0 && (
            <div>
              {prevFiles.map((prevFile, prevFileIndex) => (
                <div key={`${prevFile.name}-${prevFileIndex}`} className="flex items-center border justify-around">
                  <span className="truncate inline-block w-xs">{prevFile.name}</span>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick = {() => removeFile(prevFileIndex)}
                  ><X/></Button>
                </div>
              ))}
            </div>
          )}
      </div>
    </>
  )
}