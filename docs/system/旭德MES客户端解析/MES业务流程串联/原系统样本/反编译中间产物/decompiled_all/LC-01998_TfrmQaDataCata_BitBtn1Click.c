
void BitBtn1Click(int param_1)

{
  undefined1 *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined4 uStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_0067f973;
  uStack_18 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_18;
  cVar2 = FUN_005a37b4(*(undefined4 *)PTR_DAT_00a7e240,&uStack_8,param_1 + 0x3fc);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x350),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x340) + 200))(*(int **)(param_1 + 0x340),1);
  }
  puVar1 = puStack_10;
  *in_FS_OFFSET = uStack_18;
  puStack_10 = &UNK_0067f97a;
  puStack_14 = &UNK_0067f972;
  FUN_00404894(&uStack_8,uStack_18,puVar1);
  return;
}

