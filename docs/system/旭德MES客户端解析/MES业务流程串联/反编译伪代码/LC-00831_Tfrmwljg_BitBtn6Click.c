
void BitBtn6Click(int param_1)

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
  puStack_1c = &UNK_0096d9a7;
  iStack_20 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_20;
  iVar3 = param_1 + 0x3fc;
  puVar2 = &uStack_10;
  cVar1 = FUN_005ad5a8(*(undefined4 *)PTR_DAT_00a7dcf8,0,&uStack_8,puVar2,&uStack_c);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x36c),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x368) + 200))(*(int **)(param_1 + 0x368),1);
  }
  *in_FS_OFFSET = (int)puVar2;
  FUN_004048b8(&uStack_c,2,iVar3,&UNK_0096d9ae);
  return;
}

