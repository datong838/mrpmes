
void FUN_009f5efc(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  HWND hWnd;
  undefined4 *in_FS_OFFSET;
  bool bVar3;
  LPCSTR lpText;
  LPCSTR lpCaption;
  UINT uType;
  undefined4 uStack_18;
  undefined1 *puStack_14;
  undefined1 *puStack_10;
  undefined4 local_8;
  
  puStack_10 = &stack0xfffffffc;
  local_8 = 0;
  bVar3 = true;
  puStack_14 = &LAB_009f5f76;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  FUN_00404c90(*(undefined4 *)(param_1 + 0x42c),&DAT_009f5f8c);
  if (bVar3) {
    cVar2 = FUN_007d0190(*(undefined4 *)PTR_DAT_00a7da2c,&local_8);
    if (cVar2 != '\0') {
      FUN_00451ab8(*(undefined4 *)(param_1 + 0x3f4),local_8);
    }
  }
  else {
    uType = 0x40;
    lpCaption = &DAT_009f5f94;
    lpText = &DAT_009f5f9c;
    hWnd = (HWND)FUN_00458330(param_1);
    MessageBoxA(hWnd,lpText,lpCaption,uType);
  }
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &LAB_009f5f7d;
  puStack_14 = (undefined1 *)0x9f5f75;
  FUN_00404894(&local_8,uStack_18,puVar1);
  return;
}

