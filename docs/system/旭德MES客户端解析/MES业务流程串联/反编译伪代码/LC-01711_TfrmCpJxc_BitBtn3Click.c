
void BitBtn3Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar3;
  undefined *puStack_18;
  undefined *puStack_14;
  undefined1 *puStack_10;
  undefined4 uStack_8;
  
  puStack_10 = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_14 = &UNK_007aaf4d;
  puStack_18 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = &puStack_18;
  cVar2 = FUN_0084cb28(*(undefined4 *)PTR_DAT_00a7e1fc,param_1 + 0x448,&uStack_8);
  uVar3 = cVar2 == '\0';
  if (!(bool)uVar3) {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x330),uStack_8);
    FUN_004519a8(*(undefined4 *)(param_1 + 0x364),1);
    FUN_00404c90(*(undefined4 *)(param_1 + 0x448),&UNK_007aaf60);
    if (!(bool)uVar3) {
      FUN_004519a8(*(undefined4 *)(param_1 + 0x364),0);
      (**(code **)(**(int **)(param_1 + 0x364) + 200))(*(int **)(param_1 + 0x364),1);
    }
    (**(code **)(**(int **)(param_1 + 0x3f8) + 200))(*(int **)(param_1 + 0x3f8),1);
  }
  puVar1 = puStack_14;
  *in_FS_OFFSET = 0;
  puStack_14 = &UNK_007aaf54;
  puStack_18 = &UNK_007aaf4c;
  FUN_00404894(&uStack_8,0,puVar1);
  return;
}

