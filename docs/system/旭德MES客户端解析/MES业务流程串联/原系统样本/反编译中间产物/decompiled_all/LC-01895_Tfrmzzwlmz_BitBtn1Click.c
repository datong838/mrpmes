
void BitBtn1Click(int param_1)

{
  char cVar1;
  int *in_FS_OFFSET;
  undefined4 *puVar2;
  int iVar3;
  int iStack_20;
  undefined *puStack_1c;
  undefined1 *puStack_18;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_18 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  puStack_1c = &UNK_0097f99a;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  iVar3 = param_1 + 0x444;
  puVar2 = &uStack_10;
  cVar1 = FUN_005ad5a8(*(undefined4 *)PTR_DAT_00a7dcf8,&UNK_0097f9b0,&uStack_8,puVar2,&uStack_c);
  if (cVar1 != '\0') {
    (**(code **)(**(int **)(param_1 + 0x340) + 200))(*(int **)(param_1 + 0x340),1);
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x374),uStack_8);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&uStack_c,2,iVar3,&UNK_0097f9a1);
  return;
}

