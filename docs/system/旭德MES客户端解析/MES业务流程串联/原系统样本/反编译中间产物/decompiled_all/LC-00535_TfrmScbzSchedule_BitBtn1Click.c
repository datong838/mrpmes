
void BitBtn1Click(int param_1)

{
  char cVar1;
  undefined4 *in_FS_OFFSET;
  undefined4 uVar2;
  undefined1 *puVar3;
  undefined4 uStack_1c;
  undefined *puStack_18;
  undefined1 *puStack_14;
  undefined1 auStack_c [4];
  undefined4 uStack_8;
  
  puStack_14 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_18 = &UNK_009b4fb5;
  uStack_1c = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_1c;
  puVar3 = auStack_c;
  uVar2 = 0xffffffff;
  cVar1 = FUN_007c8020(*(undefined4 *)PTR_DAT_00a7d6e4,param_1 + 0x368,&uStack_8,0xffffffff,0);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x354),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x360) + 200))(*(int **)(param_1 + 0x360),0);
  }
  *in_FS_OFFSET = uVar2;
  FUN_00404894(&uStack_8,uVar2,puVar3,&UNK_009b4fbc);
  return;
}

